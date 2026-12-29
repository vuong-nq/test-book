function execute() {
    return Response.success([
        { title: "Tất cả", input: "/novel/all", script: "gen.js" },
        { title: "Đọc nhiều", input: "/novel/common?type=hot", script: "gen.js" },
        { title: "Mới đăng", input: "/novel/common?type=last_published", script: "gen.js" },
        { title: "Mới cập nhật", input: "/novel/common?type=newest", script: "gen.js" }
    ]);
}
