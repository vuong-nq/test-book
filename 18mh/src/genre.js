load("common.js");

function execute() {
    return readPage(HOST + "/novel/all", function (doc) {
        var data = categories(doc);
        if (!data.length) return Response.error("18MH không hiển thị bộ lọc thể loại trên trang này.");
        return Response.success(data);
    });
}
