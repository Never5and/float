# 浮光 · 桌面剧场

[打开剧场](https://never5and.github.io/float/)　·　[选择车机入口与二维码](https://never5and.github.io/float/go.html)　·　[实车检测](https://never5and.github.io/float/?view=probe)

面向横屏和超宽屏的纯网页动效工具。无需安装。请在安全驻车后体验，行驶前请关闭网页和画中画。页面不读取车辆状态，不能自动判断驻车。

## 安卓手机悬浮版

[下载安卓手机应用](https://never5and.github.io/float/phone/) · [入口二维码](https://never5and.github.io/float/qr/phone.png)

在允许安装 APK 和使用悬浮窗的安卓手机上，安装应用、授权「浮光剧场」显示在上层，点「开启悬浮并返回桌面」。双侠、锦鲤、落樱和天灯可直接显示在系统桌面和允许悬浮的应用上方。动画窗不接收触摸，系统或敏感应用可能会限制显示或点按。重新进入应用或从通知栏可关闭，锁屏自动停止。

手机应用离线绘制，没有网络、屏幕录制或无障碍服务。普通网页没有这种系统权限。iPhone 和 iPad 无法安装 APK。图片来自安卓模拟器。

## 如何使用

- 选择双侠、锦鲤、落樱或天灯。浏览器允许选择文件时，也可以用自己的透明 PNG、WebP 或 GIF。自选素材仅用于当前页面。
- 点「调节」改变大小、透明程度、速度和适用的位置选项。点「收起」隐藏控制，点边角的上箭头恢复。
- 点时钟打开秒表，在湖面点出水波。打开「指尖画板」，可以直接在动效下面画线。
- 在「底层画面」中选择「叠加到网页」。仅支持允许嵌入的 HTTPS 网页。部分网页禁止嵌入，或者在隔离框架内功能受限。请勿在嵌入页登录或输入敏感信息。
- [画中画](https://never5and.github.io/float/?view=pip) 由系统决定能否开启，使用有背景的无声动画短片。小窗本身接收触摸。
- 实时共享需要浏览器提供标准接口，并由使用者主动选择其他屏幕、窗口或标签页。共享画面仅用于本机显示，不录音、不录像、不上传，停止或离开时结束。请勿选择显示本页的屏幕，避免重复画面。

## 两种屏幕

对 23 款 L9，两个浏览器可分别使用[左屏](https://never5and.github.io/float/?device=l9&panel=left)和[右屏](https://never5and.github.io/float/?device=l9&panel=right)。双屏拼接依赖一致的时间、窗口比例和动效设置。两侧控制独立。仅在一侧打开时选「独立播放」。

对 26 款 L8 Livis，使用[大连屏入口](https://never5and.github.io/float/?device=l8)。页面根据实际浏览器视口适配，超宽窗口可选左侧、右侧或两侧。

## 原车桌面与网页的边界

「实车检测」会临时去掉网页背景，提供点按反馈。只有浏览器宿主本身允许，网页后方才可能出现实时原车桌面。网页不能强制整窗透明，也不能把触摸下发给其他应用。共享画面同样不能反向操作。是否开放共享、画中画和文件选择，请以实车浏览器为准。

## 把动效叠加到自己的网页

将下列元素放在已有页面的 body 内。父页面负责让 iframe 不参与触摸命中。

```html
<iframe title="浮光动效" aria-hidden="true" tabindex="-1"
  src="https://never5and.github.io/float/?view=overlay&amp;scene=duel&amp;scale=80&amp;opacity=90"
  style="position:fixed;inset:0;width:100%;height:100%;z-index:1000;pointer-events:none;border:0;background:transparent"
  sandbox="allow-scripts"></iframe>
```

scene 可选 duel、koi、petal、lantern。参数 scale 的范围为 45 到 160，opacity 的范围为 15 到 100。可以在自己的应用中调整图层顺序和尺寸。此模式只在所属网页中生效。
