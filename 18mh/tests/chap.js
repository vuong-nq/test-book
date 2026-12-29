// Chạy từ thư mục gốc bằng Rhino và jsoup trên Java classpath.
// HTML bên dưới là dữ liệu mô phỏng, không phải nội dung tải từ 18MH.
var nativeLoad = load;
var Response = {
    success: function (data) { return { code: 0, data: data }; },
    error: function (message) { return { code: 1, data: message }; }
};
var pageHtml = "";
var pageStatus = 200;
var requestedUrls = [];
var chapterUrl = "https://18mh.net/novel_chapter/35362/2.html";
var fetch = function (url) {
    requestedUrls.push(url);
    return {
        ok: pageStatus === 200,
        status: pageStatus,
        html: function () { return org.jsoup.Jsoup.parse(pageHtml, url); }
    };
};
load = function (name) { nativeLoad("18mh/src/" + name); };

var passed = 0;
var failed = 0;
function assert(value, message) {
    if (!value) throw new Error(message);
}
function test(name, run) {
    try {
        run();
        passed++;
        print("PASS " + name);
    } catch (error) {
        failed++;
        print("FAIL " + name + " - " + error);
    }
}
function chapter(html, status, url) {
    pageHtml = html;
    pageStatus = status || 200;
    requestedUrls = [];
    load("chap.js");
    return execute(url || chapterUrl);
}
function referenceHtml(html) {
    return String(org.jsoup.Jsoup.parse(html).select("main.app-content .article").html()).trim();
}

test("TOC passes the supplied novel_chapter URL to the reader", function () {
    pageHtml = '<a class="detail-page__catalog-item" href="/novel_chapter/35362/2.html"><span class="detail-page__chapter-title">Chapter 2</span></a>';
    pageStatus = 200;
    load("toc.js");
    var toc = execute("https://18mh.net/novel/detail/35362");
    assert(toc.code === 0 && toc.data.length === 1, "missing chapter");
    assert(toc.data[0].url === chapterUrl, "changed chapter URL");
    var result = chapter('<main class="app-content"><div class="article"><p>Test paragraph.</p></div></main>', 200, toc.data[0].url);
    assert(result.code === 0 && requestedUrls[0] === chapterUrl, "failed chapter request");
});
test("content after an empty first article matches the reference", function () {
    var html = '<main class="app-content"><div class="article"></div><div class="article"><p>Test paragraph.</p></div></main>';
    var result = chapter(html);
    assert(result.code === 0 && result.data === referenceHtml(html), "later article was discarded");
});
test("all article blocks are preserved in order", function () {
    var html = '<main class="app-content"><div class="article"><p>First.</p></div><div class="article"><p>Second.</p></div></main>';
    var result = chapter(html);
    assert(result.code === 0 && result.data === referenceHtml(html), "chapter was truncated");
});
test("HTML without text is preserved as in the reference", function () {
    var html = '<main class="app-content"><div class="article"><img src="https://example.org/page.png"></div></main>';
    var result = chapter(html);
    assert(result.code === 0 && result.data === referenceHtml(html), "text check discarded HTML");
});
test("paragraphs, line breaks and entities match the reference", function () {
    var html = '<main class="app-content"><div class="article"><p>Test &amp; test.<br>Next line.</p><p>Last.</p></div></main>';
    var result = chapter(html);
    assert(result.code === 0 && result.data === referenceHtml(html), "changed formatting");
    assert(typeof result.data === "string", "returned a Java object");
});
test("HTML wrappers retain content as in the reference", function () {
    var html = '<main class="app-content"><div class="article"><noscript><p>Test paragraph.</p></noscript></div></main>';
    var result = chapter(html);
    assert(result.code === 0 && result.data === referenceHtml(html), "content wrapper was discarded");
});
test("missing article produces an error", function () {
    assert(chapter('<main class="app-content"><h1>Test title</h1></main>').code === 1, "accepted title as content");
});
test("empty article produces an error", function () {
    assert(chapter('<main class="app-content"><div class="article"> </div></main>').code === 1, "accepted empty content");
});
test("HTTP 403 produces an error", function () {
    var result = chapter("", 403);
    assert(result.code === 1 && result.data.indexOf("403") >= 0, "lost HTTP error");
});
test("Cloudflare block page is not saved as chapter content", function () {
    assert(chapter('<div id="cf-error-details">Blocked</div>').code === 1, "accepted block page");
});
test("URLs outside 18MH are rejected before fetching", function () {
    var result = chapter("", 200, "https://example.org/novel_chapter/35362/2.html");
    assert(result.code === 1 && requestedUrls.length === 0, "requested another host");
});
print(passed + " passed, " + failed + " failed");
if (failed) throw new Error("Chapter regression tests failed");
