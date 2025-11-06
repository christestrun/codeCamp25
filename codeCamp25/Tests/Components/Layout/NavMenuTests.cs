using Bunit;
using Xunit;
using codeCamp25.Components.Layout;
using Microsoft.AspNetCore.Components.Routing;
using System.Linq;

namespace codeCamp25.Tests.Components;

public class NavMenuTests : TestContext
{
    [Fact]
    public void NavMenu_RendersCorrectLinks()
    {
        // Act
        var cut = RenderComponent<NavMenu>();

        // Assert
        var navLinks = cut.FindAll("a.nav-link");
        
        // Check Home link
        var homeLink = navLinks.FirstOrDefault(a => a.GetAttribute("href") == "");
        Assert.NotNull(homeLink);
        Assert.Contains("Home", homeLink.TextContent);

        // Check Map link
        var mapLink = navLinks.FirstOrDefault(a => a.GetAttribute("href") == "map");
        Assert.NotNull(mapLink);
        Assert.Contains("Map", mapLink.TextContent);

        // Verify total number of links
        Assert.Equal(2, navLinks.Count);
    }
}