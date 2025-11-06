using Bunit;
using Xunit;
using codeCamp25.Components.Pages;

public class HomeTests : TestContext
{
    [Fact]
    public void HomeComponent_RendersCorrectly()
    {
        var cut = RenderComponent<Home>();
        cut.Find("h1").MarkupMatches("<h1>Hello, world!</h1>");
    }
}