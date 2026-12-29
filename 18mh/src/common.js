// Tham khảo cấu trúc HTML của 18MH: https://github.com/dat-bi/ext-vbook/tree/main/extensions/18mh
load("config.js");
var HOST = BASE_URL;

function absoluteUrl(value) {
    var url = String(value || "").trim();
    if (!url || url.charAt(0) === "#") return "";
    if (/^\/\//.test(url)) return "https:" + url;
    if (/^https?:\/\//i.test(url)) return url;
    if (/^[a-z]+:/i.test(url)) return "";
    return HOST + "/" + url.replace(/^\//, "");
}

function siteUrl(value) {
    var url = absoluteUrl(value).replace(/^https?:\/\/(?:www\.)?18mh\.net\//i, HOST + "/");
    return url.indexOf(HOST + "/") === 0 ? url.split("#")[0] : "";
}

function novelUrl(value) {
    var url = siteUrl(value);
    return url.indexOf(HOST + "/novel/") === 0 ? url : "";
}

function bookUrl(value) {
    var url = String(value || "").trim().replace(/^(?:www\.)?18mh\.net\//i, "/");
    var match = novelUrl(url).slice(HOST.length).match(/^\/novel\/detail(?:\/|\?id=)(\d+)\/?(?:[?&].*)?$/);
    return match ? HOST + "/novel/detail/" + match[1] : "";
}

function coverUrl(image) {
    if (!image) return "";
    var url = absoluteUrl(String(image.attr("data-src")) || String(image.attr("src")));
    return url ? "https://base64-image.luhanhgia09.workers.dev/proxy?url=" + url : "";
}

function bookInfo(doc) {
    var title = doc.select(".detail-page__title").first();
    var author = doc.select('.detail-page__meta-item a[href*="/author/"]').first();
    return {
        name: title ? String(title.text()).trim() : "",
        cover: coverUrl(doc.select(".detail-page__poster-img").first()),
        author: author ? String(author.text()) : "",
        host: HOST
    };
}

function readPage(url, parse) {
    if (!url) return Response.error("Đường dẫn 18MH không hợp lệ.");
    var response = fetch(url);
    if (!response || !response.ok) {
        var status = response && response.status;
        if (String(status) === "403") return Response.error("18MH từ chối truy cập (HTTP 403). Hãy kiểm tra trang trong trình duyệt vBook.");
        return Response.error("Không tải được trang 18MH" + (status ? " (HTTP " + status + ")" : "") + ".");
    }
    var doc = response.html();
    if (!doc) return Response.error("Không đọc được trang 18MH.");
    if (doc.select("#cf-error-details, #challenge-running, #challenge-form").size()) {
        return Response.error("18MH đang yêu cầu xác minh truy cập. Hãy mở trang trong trình duyệt vBook rồi thử lại.");
    }
    return parse(doc);
}

function categories(doc) {
    var data = [], seen = {};
    var links = doc.select('a[href*="/novel/all/"], a[href*="/novel/all?"], .detail-page__meta-item a[href*="/all/"], a.detail-page__tag[href], .detail-page__tag a[href]');
    for (var i = 0; i < links.size(); i++) {
        var link = links.get(i);
        var input = novelUrl(link.attr("href"));
        var title = String(link.text()).trim();
        if (!input || !title || seen[input] || /[?&]page=/.test(input)) continue;
        seen[input] = true;
        data.push({ title: title, input: input, script: "gen.js" });
    }
    return data;
}
