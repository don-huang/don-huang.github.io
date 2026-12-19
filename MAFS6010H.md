# MAFS 6010H 课程网站维护

[课程入口](https://don-huang.com/mafs6010h/) · [第一周](https://don-huang.com/mafs6010h/#week-1)

访问者输入共享密码后，浏览器在本地解密课程正文。单击资料时，浏览器只下载并解密选中的文件。刷新、关闭页面或点击锁形按钮会重新上锁。仅课程入口、题图、任课教师和简介等信息公开显示。

## 更新课程

以下命令在项目根目录逐条运行，需要 Node.js 20 或更高版本、Bash 和 Hugo。

1. 初次在新电脑维护时运行 `node scripts/mafs6010h/pack.mjs restore`，按提示输入课程密码。此命令仅补齐缺失的文件，不覆盖已存在的文件。
2. 将要发给学生的文件放到 `static/mafs6010h/日期/`。例如，若使用 `static/mafs6010h/20261223/ch03_en.pdf`，在本地 `data/mafs6010h.yaml` 的对应周次填写 `/mafs6010h/20261223/ch03_en.pdf`。可复制第一周的列表格式，尚未发放的类别留空。录播等外部链接请使用 HTTPS 并在托管平台设置访问权限。
3. 新公告放在该 YAML 文件的 `announcements` 最上方。只显示最新两条，其余可展开。若要更新课表、教学主题或考核日期，请编辑本地 `source_materials/mafs6010h/index.md`。日历依据这份课表生成。大纲放在 `static/20261218/`。
4. 运行以下命令，输入现有密码。完成后到 [本地课程页](http://localhost:1313/mafs6010h/) 试用，按 Ctrl+C 退出预览。

```sh
node scripts/mafs6010h/pack.mjs
hugo server --disableFastRender
```

5. 检查发布清单。常规内容更新只需提交下面的加密产物。推送到 main 会触发 GitHub Pages 部署。

```sh
git add -- assets/mafs6010h/page.bin assets/mafs6010h/secure scripts/mafs6010h/source.bin
git diff --cached --stat
git commit -m "Update MAFS 6010H course materials"
git push origin main
```

## 密码与存档

- 更换密码时，用 `node scripts/mafs6010h/pack.mjs rotate` 代替第 4 步的打包命令，按提示输入原密码和新密码，再预览、提交并推送。请自行保管密码。站点和 GitHub Actions 不保存密码。
- 公开仓库仅需保留入口、模板、加密的课程内容及加密备份。上述原件已被 Git 忽略，静态文件原件也被 Hugo 排除。不要强制提交明文。更新后请备份本地源文件，尤其在多台电脑间切换时。
- `scripts/mafs6010h/source.bin` 备份本地课程 Markdown 和 YAML，使用相同的共享密码。请将其中的注释也视为学生可读内容。不应放入未发布答案、个人资料、私密令牌等。
- 共享密码不核验选课身份。已经公开的 Git 历史版本、缓存和下载副本无法通过更换网站密码收回。访问受严格限制的资料请使用校内登录平台。
