using Azure;
using Azure.Core;
using Azure.Maps.Search;
using codeCamp25.Components; // <-- Add this using for the 'App' component

var builder = WebApplication.CreateBuilder(args);

// --- 1. Configuration & Service Registration ---

// Add services for Blazor and HttpClient
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();
builder.Services.AddHttpClient(); // Required for dependency injection in Map.razor

// Retrieve the Azure Maps subscription key securely from User Secrets.
var subscriptionKey = builder.Configuration["AzureMaps:SubscriptionKey"];

// Robustness check: Ensure the key is actually set before starting.
if (string.IsNullOrEmpty(subscriptionKey))
{
    throw new InvalidOperationException("Azure Maps Subscription Key is not configured. Please set it using 'dotnet user-secrets set \"AzureMaps:SubscriptionKey\" \"YOUR_KEY\"'.");
}

// Register the Azure Maps Search Client for Dependency Injection.
var credential = new AzureKeyCredential(subscriptionKey);
var mapsClient = new MapsSearchClient(credential);
builder.Services.AddSingleton(mapsClient);

var app = builder.Build();

// --- 2. Middleware Pipeline Configuration ---
app.UseHttpsRedirection();

// Add middleware to serve static files from wwwroot (CSS, JS, etc.)
app.UseStaticFiles();
app.UseAntiforgery();

// --- 3. Route Endpoints ---

// Map Blazor components as the primary endpoints and enable interactive server rendering.
// This will now handle the root '/' route and display your Home.razor page.
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

// This endpoint provides the configuration needed by the Blazor Map component.
app.MapGet("/api/maps/config", (IConfiguration config) => 
{
    return Results.Ok(new 
    {
        SubscriptionKey = config["AzureMaps:SubscriptionKey"]
    });
});

// --- CHANGE START ---
// The '/search' endpoint has been removed as it was only for initial testing
// and is not used by the final application. Client-side search is handled
// directly in mapInterop.js.
// --- CHANGE END ---

// --- 4. Run the Application ---
app.Run();