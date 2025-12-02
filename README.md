# 🎄 3D Christmas Tree

一个交互式 3D 圣诞树 Web 应用，采用深祖母绿和高光金色主题，配有电影级辉光效果和动态粒子交互。


https://github.com/user-attachments/assets/791b6b59-f764-4129-a8eb-b4403cb57f00


## ✨ 功能特性

- 🖼️ **照片挂件**：树上挂载的可自定义照片占位符
- 🎮 **交互动画**：
  - 上下拖动：粒子散开/聚拢
  - 左右拖动：3D 旋转视角
  - 散开时照片自动面向镜头
- 👋 **手势控制** (需摄像头权限)：
  - **张开手掌**：粒子散开
  - **握紧拳头**：粒子聚拢
  - **左右移动手**：控制树的旋转方向和速度

## 🚀 快速开始


```bash
npm install

npm run dev

# 打开 http://localhost:5173
```

### 添加自定义照片

1. 将您的照片放入 `public/photos/` 文件夹
2. 重命名为 `1.jpg`, `2.jpg`, `3.jpg` ...（支持 .jpg 或 .png）
3. 刷新页面即可看到您的照片



## 🎨 自定义配置

### 调整粒子数量

编辑 `src/components/Tree.jsx`：
```javascript
const COUNT = 2000  // 增加/减少粒子数量
```

### 调整照片大小

编辑 `src/components/Photos.jsx`：
```javascript
<planeGeometry args={[0.4, 0.5]} />  
```

### 调整照片亮度

编辑 `src/components/Photos.jsx`：
```javascript
emissiveIntensity={0.5}  
```

### 调整照片分布

编辑 `src/components/Photos.jsx`：
```javascript
const y = (Math.random() * TREE_HEIGHT * 0.8) - (TREE_HEIGHT / 2) + 0.5
```

## 🛠️ 技术栈

- **React** - UI 框架
- **Three.js** - 3D 图形库
- **React Three Fiber** - Three.js 的 React 渲染器
- **@react-three/drei** - R3F 辅助工具
- **@react-three/postprocessing** - 后处理效果
- **MediaPipe** - 手势识别
- **Vite** - 构建工具

## 🎁 致谢

圣诞快乐！🎄✨
