# Notion Clone - Zeabur 部署指南

## 📋 部署前准备

项目已经完成以下配置：
- ✅ 创建了 `zbpack.json` 配置文件
- ✅ 代码已提交到本地 Git 仓库
- ✅ 项目构建测试完成

## 🚀 部署步骤

### 方法 1: 通过 GitHub（推荐）

#### 步骤 1: 创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名称填写: `notion-clone`
3. 选择 **Public** (公开)
4. **不要**勾选 "Initialize this repository with a README"
5. 点击 "Create repository"

#### 步骤 2: 推送代码到 GitHub

复制 GitHub 页面显示的命令，或使用以下命令：

```bash
cd ~/multi-agent-supervisor/notion-clone

# 添加 GitHub 远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/notion-clone.git

# 推送代码
git branch -M main
git push -u origin main
```

#### 步骤 3: 在 Zeabur 导入项目

1. 访问 https://zeabur.com
2. 登录你的账号
3. 点击 "New Project"
4. 选择 "Import from GitHub"
5. 找到并选择 `notion-clone` 仓库
6. Zeabur 会自动检测到这是一个 React 项目

#### 步骤 4: 配置部署

Zeabur 会自动读取 `zbpack.json` 配置：
- **Build Command**: `npm run build`
- **Install Command**: `npm install`
- **Output Directory**: `build`

点击 "Deploy" 开始部署。

#### 步骤 5: 获取域名

部署完成后：
1. 点击项目
2. 进入 "Networking" 标签
3. 点击 "Generate Domain" 生成免费域名
4. 或者绑定自定义域名

---

### 方法 2: 通过 Zeabur CLI（可选）

如果你有 Zeabur CLI：

```bash
# 安装 Zeabur CLI
npm install -g @zeabur/cli

# 登录
zeabur auth login

# 部署
cd ~/multi-agent-supervisor/notion-clone
zeabur deploy
```

---

## 📦 项目配置文件

### zbpack.json
```json
{
  "build_command": "npm run build",
  "install_command": "npm install",
  "output_dir": "build"
}
```

---

## ✅ 部署检查清单

- [ ] GitHub 仓库已创建
- [ ] 代码已推送到 GitHub
- [ ] Zeabur 项目已创建
- [ ] 部署成功
- [ ] 域名已配置
- [ ] 网站可以正常访问

---

## 🔧 环境变量（如需要）

如果将来需要添加环境变量，在 Zeabur 项目设置中：

1. 进入项目 "Settings"
2. 找到 "Environment Variables"
3. 添加需要的环境变量

当前项目使用 LocalStorage，暂时不需要后端或环境变量。

---

## 📊 项目信息

- **项目名称**: Notion Clone
- **技术栈**: React 19 + TypeScript
- **构建工具**: Create React App
- **部署平台**: Zeabur
- **本地路径**: `~/multi-agent-supervisor/notion-clone`

---

## 🆘 常见问题

### 部署失败？

1. 检查 `package.json` 中的构建脚本
2. 确保 `build` 文件夹存在
3. 查看 Zeabur 部署日志

### 如何更新部署？

只需推送新代码到 GitHub：

```bash
git add .
git commit -m "Update features"
git push
```

Zeabur 会自动重新部署。

---

## 🎉 部署后

部署成功后，你将获得：
- 一个可以公开访问的 Notion Clone 应用
- 免费的 HTTPS 域名
- 自动 CI/CD（推送即部署）

---

**准备好了吗？开始部署吧！** 🚀
