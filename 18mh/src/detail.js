load("common.js");

function execute(url) {
    return readPage(bookUrl(url), function (doc) {
        var book = bookInfo(doc);
        if (!book.name) return Response.error("Không tìm thấy tên truyện trên 18MH.");
        book.description = String(doc.select(".detail-intro__text").text());
        book.detail = String(doc.select(".detail-page__meta-item").text());
        book.ongoing = /连载|連載/.test(book.detail);
        book.genres = categories(doc);
        return Response.success(book);
    });
}
