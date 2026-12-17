# MAFS 6010H 课程网站维护

[课程首页](https://don-huang.com/mafs6010h/) · [更新资料和公告](data/mafs6010h.yaml) · [修改课表和主题](content/events/mafs6010h/index.md)

## 每周发布

1. 把这次可以公开的文件放进 `static/mafs6010h/week-01/` 等目录。网页地址要去掉 `static` 前缀，保留开头的 `/`。
2. 打开 `data/mafs6010h.yaml`，在相应的 `number` 下填入链接。每类可以只填一个地址，也可以按讲次列出多份。空白表示尚未发布。
3. 新公告放在 `announcements` 列表最上方。页面显示前两条，更早的公告可以展开。日期仅供显示，提交到 `main` 后会立即触发部署。

下面是填写示例。请用实际链接替换示例地址。

```yaml
announcements:
  - date: '2026-12-23'
    title: Week 1 notes
    text: "The notes for both lectures are now in [Week 1](#week-1)."

weeks:
  - number: 1
    slides: /mafs6010h/week-01/slides.pdf
    notes:
      - {title: Lecture 1, url: /mafs6010h/week-01/notes-01.pdf}
      - {title: Lecture 2, url: /mafs6010h/week-01/notes-02.pdf}
    homework: /mafs6010h/week-01/homework.pdf
    solutions:
    video: 'https://example.org/recording'
```

已提交到公开仓库的内容任何人都能看到。未发布的答案请留在仓库外。仅供选课学生使用的录播或资料，请填需要登录的 HTTPS 链接，并在托管平台设置访问权限。

## 课表与预览

- 课程周按周日至周六分组，页面按香港时间展开当周。可直接分享 `https://don-huang.com/mafs6010h/#week-3` 等链接。
- 如要更改教室、时间或期末展示场地，修改 [课程页](content/events/mafs6010h/index.md) 的 `sessions`。周列表、考核日期、完整课表和日历共用它。若大纲也变更，请同步更新 PDF 和相关公告。
- 在项目根目录运行 `hugo server --disableFastRender`，打开 [本地预览](http://localhost:1313/mafs6010h/)。用 `hugo --minify` 检查构建。每周资料中的本地文件路径写错时，构建会报错并标出周次。
- 将更新过的 YAML 和此次发布的文件一同提交并推送到 `main`。等待 GitHub Pages 部署完成，打开课程页检查下载链接。导入日历得到的是当时课表的副本。
