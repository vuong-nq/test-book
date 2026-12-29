load("common.js");

function execute(url) {
    var link = bookUrl(url);
    return readPage(link, function (doc) {
        var book = bookInfo(doc);
        if (!book.name) return Response.error("Không tìm thấy tên truyện trên 18MH.");
        book.description = String(doc.select(".detail-intro__text").text());
        book.detail = String(doc.select(".detail-page__meta-item").text());
        book.ongoing = /连载|連載/.test(book.detail);
        book.genres = categories(doc);
        var metadata = doc.select(".detail-page__meta-item");
        for (var i = 0; i < metadata.size(); i++) {
            var text = String(metadata.get(i).text()).trim();
            if (/连载|連載|完结|完結/.test(text)) book.status = text;
            if (/更新/.test(text)) book.lastUpdate = text;
        }
        book.comment = {
            input: HOST + "/index/commentList?type=1&target_id=" + link.match(/\/detail\/(\d+)/)[1],
            script: "comment.js"
        };
        return Response.success(book);
    });
}
