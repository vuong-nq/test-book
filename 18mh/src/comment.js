load("common.js");

function execute(input, page) {
    var url = siteUrl(input);
    if (!url) return Response.error("Đường dẫn bình luận 18MH không hợp lệ.");
    var current = parseInt(page, 10) || 1;
    var response = fetch(url + "&order=id&limit=5&page=" + current);
    if (!response || !response.ok) return Response.error("Không tải được bình luận 18MH.");
    var json = response.json();
    var items = json && json.data && json.data.comments;
    if (!items || !items.length) return Response.success([]);
    var comments = [];
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        comments.push({
            name: item.user ? item.user.nick_name : "",
            content: item.comment_content
        });
    }
    return Response.success(comments, String(current + 1));
}
