load("common.js");

function execute(key) {
    key = String(key).trim();
    var url = /^\d+$/.test(key) ? HOST + "/novel/detail/" + key : bookUrl(key);
    if (!url) return Response.error("Hãy nhập mã truyện hoặc dán link truyện 18MH, ví dụ 35362.");
    return readPage(url, function (doc) {
        var book = bookInfo(doc);
        if (!book.name) return Response.error("Không tìm thấy truyện này trên 18MH.");
        book.link = url;
        book.description = book.author;
        return Response.success([book]);
    });
}
