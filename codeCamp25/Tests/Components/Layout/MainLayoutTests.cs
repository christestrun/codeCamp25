using Bunit;
using Xunit;
using codeCamp25.Components.Layout;
using Microsoft.AspNetCore.Components; // <-- Add this using for RenderFragment

namespace codeCamp25.Tests.Components.Layout;

public class MainLayoutTests : TestContext
{
    [Fact]
    public void MainLayout_RendersNavMenuAndBodyContent()
    {
        // Arrange: Define some child content to pass to the layout
        var childContent = "<p>This is the body content</p>";

        // Act: Render the MainLayout.
        // FIX: Use .Add(p => p.Body, ...) to target the correct parameter for layouts
        // instead of the more generic .AddChildContent().
        var cut = RenderComponent<MainLayout>(parameters => parameters
            .Add(p => p.Body, childContent)
        );

        // Assert: Check that the NavMenu is rendered (by finding its brand element)
        cut.Find(".navbar-brand").MarkupMatches("<a class=\"navbar-brand\" href=\"\">codeCamp25</a>");

        // Assert: Check that the child content is rendered within the article element
        cut.Find("article.content").InnerHtml.Contains(childContent);
    }
}