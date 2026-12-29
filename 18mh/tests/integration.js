// Chạy từ thư mục gốc bằng Rhino và jsoup trên Java classpath.
// Chỉ dùng HTML và JSON mô phỏng, không tải nội dung truyện thật.
load("18mh/tests/chap.js");

Response.success = function (data, next) { return { code: 0, data: data, next: next }; };
var pageJson = null;
fetch = function (url) {
    requestedUrls.push(url);
    return {
        ok: pageStatus === 200,
        status: pageStatus,
        html: function () { return org.jsoup.Jsoup.parse(pageHtml, url); },
        json: function () { return pageJson; }
    };
};
function runScript(script, input, html, page) {
    pageHtml = html || "";
    pageStatus = 200;
    requestedUrls = [];
    load(script);
    return execute(input, page);
}

var detailHtml = '<h1 class="detail-page__title">Sample book</h1>' +
    '<div class="detail-page__meta-item"><a href="/novel/author/1">Sample author</a></div>' +
    '<div class="detail-page__meta-item">连载</div>' +
    '<div class="detail-page__meta-item">更新 2026-12-29</div>' +
    '<img class="detail-page__poster-img" data-src="/cover.png">' +
    '<div class="detail-intro__text">Sample description</div>' +
    '<a class="detail-page__tag" href="/novel/all?category=1">Sample category</a>' +
    '<a class="detail-page__catalog-item" href="/novel_chapter/35362/2.html">' +
    '<span class="detail-page__chapter-title">Chapter 2</span></a>';

test("detail retains displayed fields and connects comments", function () {
    var result = runScript("detail.js", "https://18mh.net/novel/detail?id=35362", detailHtml);
    assert(result.code === 0, "detail failed");
    var book = result.data;
    assert(book.name === "Sample book" && book.author === "Sample author", "missing title or author");
    assert(book.description === "Sample description" && book.detail.indexOf("连载") >= 0, "lost displayed fields");
    assert(book.ongoing && book.status === "连载" && book.lastUpdate === "更新 2026-12-29", "lost metadata");
    assert(book.cover === "https://base64-image.luhanhgia09.workers.dev/proxy?url=https://18mh.net/cover.png", "wrong cover proxy");
    assert(book.genres.length === 1 && book.genres[0].script === "gen.js", "missing category");
    assert(book.comment.input === "https://18mh.net/index/commentList?type=1&target_id=35362", "wrong comment endpoint");
    assert(book.comment.script === "comment.js", "missing comment script");
});

test("missing detail fields return an error without throwing", function () {
    assert(runScript("detail.js", "/novel/detail/35362", "<main></main>").code === 1, "accepted empty detail");
    var result = runScript("detail.js", "/novel/detail/35362", '<h1 class="detail-page__title">Sample book</h1>');
    assert(result.code === 0 && result.data.cover === "" && result.data.author === "", "optional fields crashed");
});

test("list accepts absolute URLs and replaces an existing page", function () {
    var html = '<ul class="index-content"><li><a href="/novel/detail/35362"><img data-src="/cover.png"></a><h3>Sample book</h3></li></ul>';
    var result = runScript("gen.js", "https://18mh.net/novel/common?type=hot&page=1&", html, "2");
    assert(requestedUrls[0] === "https://18mh.net/novel/common?type=hot&page=2", "invalid list URL");
    assert(result.code === 0 && result.data.length === 1, "missing list result");
    assert(result.data[0].link === "https://18mh.net/novel/detail/35362", "wrong book link");
    assert(result.data[0].cover.indexOf("/proxy?url=") >= 0, "list cover bypassed proxy");
    assert(result.next === "3", "wrong next page");
});

test("list stops at an empty page", function () {
    var result = runScript("gen.js", "/novel/all", "<main></main>", "2");
    assert(result.code === 0 && !result.data.length && !result.next, "did not stop");
});

test("comments parse JSON and request the correct page", function () {
    pageJson = { data: { comments: [{ user: { nick_name: "Reader" }, comment_content: "Sample comment" }] } };
    var result = runScript("comment.js", "https://18mh.net/index/commentList?type=1&target_id=35362", "", "2");
    assert(result.code === 0 && result.data[0].name === "Reader" && result.data[0].content === "Sample comment", "wrong comment data");
    assert(requestedUrls[0] === "https://18mh.net/index/commentList?type=1&target_id=35362&order=id&limit=5&page=2", "wrong comment URL");
    assert(result.next === "3", "wrong comment page");
    pageJson = { data: { comments: [] } };
    result = execute("https://18mh.net/index/commentList?type=1&target_id=35362", "3");
    assert(!result.data.length && !result.next, "empty comments did not stop");
});

test("search by ID uses the same detail extraction", function () {
    var result = runScript("search.js", "35362", detailHtml);
    assert(result.code === 0 && result.data[0].name === "Sample book", "search failed");
    assert(result.data[0].link === "https://18mh.net/novel/detail/35362", "wrong search link");
});

test("configured host applies to detail, covers and comments", function () {
    CONFIG_URL = "https://example.org/";
    try {
        var result = runScript("detail.js", "https://18mh.net/novel/detail/35362", detailHtml);
        assert(result.code === 0 && requestedUrls[0] === "https://example.org/novel/detail/35362", "host was not replaced");
        assert(result.data.cover.indexOf("url=https://example.org/cover.png") >= 0, "wrong configured cover");
        assert(result.data.comment.input.indexOf("https://example.org/index/") === 0, "wrong configured comments");
    } finally {
        CONFIG_URL = "";
        load("common.js");
    }
});

print(passed + " passed, " + failed + " failed (including chapter tests)");
if (failed) throw new Error("18MH integration tests failed");
