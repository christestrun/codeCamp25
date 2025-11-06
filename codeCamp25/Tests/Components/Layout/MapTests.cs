using Bunit;
using Xunit;
using codeCamp25.Components.Pages;
using Microsoft.Extensions.DependencyInjection;
using System.Net.Http;
using System.Threading.Tasks;
using codeCamp25.Models;
using System.Linq;
using Microsoft.AspNetCore.Components.Web;
using RichardSzalay.MockHttp;
using Bunit.JSInterop; // <-- Add this using for BunitJSModuleInterop

namespace codeCamp25.Tests.Components;

public class MapTests : TestContext
{
    // --- FIX: Make the jsModule mock a field so tests can access it ---
    private readonly BunitJSModuleInterop _jsModule;

    public MapTests()
    {
        // Mock the JS interop (remains the same)
        JSInterop.Mode = JSRuntimeMode.Strict;
        // --- FIX: Initialize the field instead of a local variable ---
        _jsModule = JSInterop.SetupModule("./js/mapInterop.js");
        _jsModule.SetupVoid("initMap", _ => true);
        _jsModule.SetupVoid("searchLocation", _ => true);
        _jsModule.Setup<double[]>("findNearestRoad", _ => true).SetResult(new[] { 172.6, -43.5 });
        _jsModule.SetupVoid("updateDestinationMarker", _ => true);
        _jsModule.SetupVoid("recenterAndFitJourney", _ => true);
        _jsModule.SetupVoid("drawPath", _ => true);
        _jsModule.Setup<double>("computeBearingDegrees", _ => true).SetResult(90.0);

        // --- THE CORRECT WAY TO USE RichardSzalay.MockHttp WITH BUNIT ---
        var mockHttp = new MockHttpMessageHandler();
        var mapConfig = new MapConfig { SubscriptionKey = "fake_key_for_testing" };
        mockHttp.When("/api/maps/config")
                .Respond("application/json", System.Text.Json.JsonSerializer.Serialize(mapConfig));
        var client = mockHttp.ToHttpClient();
        client.BaseAddress = new Uri("http://localhost/");
        Services.AddSingleton<HttpClient>(client);
    }

    [Fact]
    public void Map_InitialRender_ShowsSearchAndDisabledButton()
    {
        var cut = RenderComponent<Map>();
        cut.Find("p").MarkupMatches("<p>Search for a location or click the map to select your starting point.</p>");
        var searchInput = cut.Find("input[type=text]");
        Assert.NotNull(searchInput);
        var startButton = cut.FindAll("button").FirstOrDefault(b => b.TextContent.Contains("Start Trip"));
        Assert.NotNull(startButton);
        Assert.True(startButton.HasAttribute("disabled"));
    }

    [Fact]
    public async Task Map_AfterMapClick_EnablesStartButton()
    {
        var cut = RenderComponent<Map>();
        await cut.Instance.OnMapClick(172.6, -43.5);
        cut.Render();
        var startButton = cut.FindAll("button").FirstOrDefault(b => b.TextContent.Contains("Start Trip"));
        Assert.NotNull(startButton);
        Assert.False(startButton.HasAttribute("disabled"));
    }

    [Fact]
    public async Task StartTrip_WhenRouteCalculationFails_ShowsErrorMessage()
    {
        // Arrange
        // --- FIX: Setup the mock on the correct module interop object ---
        _jsModule.Setup<RouteStep[]?>("calculateRouteToRandomDestination", _ => true).SetResult(null);
        var cut = RenderComponent<Map>();
        await cut.Instance.OnMapClick(172.6, -43.5);
        cut.Render();

        // Act
        var startButton = cut.FindAll("button").FirstOrDefault(b => b.TextContent.Contains("Start Trip"));
        Assert.NotNull(startButton);
        await startButton.ClickAsync(new MouseEventArgs());

        // Assert
        var alert = cut.Find("div.alert-danger");
        Assert.NotNull(alert);
        Assert.Contains("Could not calculate a spontaneous trip from this location.", alert.TextContent);
    }
}