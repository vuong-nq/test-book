load("common.js");

function execute(input, page) {
    var url = novelUrl(input);
    if (!url) return Response.error("Danh mục 18MH không hợp lệ.");
    var current = parseInt(page, 10) || 1;
    url = url.replace(/([?&])page=[^&]*&?/g, "$1").replace(/[?&]$/, "");
    url += (url.indexOf("?") < 0 ? "?" : "&") + "page=" + current;
    return readPage(url, function (doc) {
        var items = doc.select(".index-content li");
        if (!items.size()) items = doc.select('main a[href*="/novel/detail"]');
        var books = [], seen = {};
        for (var i = 0; i < items.size(); i++) {
            var item = items.get(i);
            var link = item.select('a[href*="/novel/detail"]').first();
            if (!link) continue;
            var href = bookUrl(link.attr("href"));
            if (!href || seen[href]) continue;
            var image = item.select("img").first();
            var name = String(item.select("h3").text()).trim() || (image ? String(image.attr("alt")) : "") || String(link.text()).trim();
            if (!name) continue;
            seen[href] = true;
            books.push({ name: name, link: href, cover: coverUrl(image), host: HOST });
        }
        if (!books.length && current === 1) return Response.error("Không tìm thấy danh sách truyện trên 18MH.");
        var pager = doc.select(".pagination, .pager");
        if (!books.length || (pager.size() && !pager.select('a[href*="page=' + (current + 1) + '"]').size())) {
            return Response.success(books);
        }
        return Response.success(books, String(current + 1));
    });
}
