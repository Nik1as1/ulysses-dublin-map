<div align="center">

# 尤利西斯 × 都柏林

**读到哪，地图跟到哪。**

给读不下去《尤利西斯》的人：一边是中文伴读，一边是 1904 年 6 月 16 日的都柏林。

### [▶ 在线打开](https://nik1as1.github.io/ulysses-dublin-map/)

不用安装，电脑和手机都能用。

**简体中文** · [English](README.en.md)

<img src="docs/demo.gif" width="900" alt="第三章：现代地图慢慢变成 1906–09 年的老地图，街区变回沙滩，斯蒂芬的路线不动">

<sub>第三章，斯蒂芬在海滩上走。那片沙滩今天大半成了陆地，切到老地图，他才真的走在沙上。</sub>

</div>

## 你是不是也卡在这里

- 第三章开头，他到底在干什么？（闭着眼睛走路。）
- 这句话是谁说的，还是他心里想的？
- 他去舅妈家了吗？（没有。整段对话都是他想象的。）
- 布卢姆为什么突然拐进博物馆？（他看见了一顶草帽。）
- 第十章一下子冒出几十个人，谁在哪条街上？（十九个片段，读到谁，谁的路线就亮起来。）

《尤利西斯》写的是一座真城市里的一天，街名、店铺、桥都对得上。知道人在哪、话是谁说的，这本书就好读多了。

## 在自己电脑上跑

只想看的话，[直接打开在线版](https://nik1as1.github.io/ulysses-dublin-map/)。想改内容、自己跑一份，有 Python 3 就行，不用装别的。看地图要联网。

```bash
git clone https://github.com/Nik1as1/ulysses-dublin-map.git
cd ulysses-dublin-map
python3 serve.py
```

浏览器会自己打开 `http://127.0.0.1:1904`。Mac 上也可以直接双击 `打开地图.command`。

## 能做什么

| 功能 | 怎么用 |
|---|---|
| **跟着读** | 滚动伴读，地图自己飞到下一处。人真的到了、只看见、只想到，三种点画得不一样 |
| **新老地图** | 现代地图和 1906–09 年的老地图一键切换，也能调浓淡叠着看 |
| **中文伴读** | 一段一段讲发生了什么。难处点一下出注释，英文原文带行号，点开才显示 |
| **地点卡片** | 书里在这里发生了什么，当年是什么样，今天还在不在。部分地点有新老照片，有几组能拖着对比 |
| **我在哪** | 地图显示你的位置，走到书里的地点附近会提醒你打卡。位置只在你的浏览器里算，本项目不收集 |
| **手机和电脑** | 两种版面都做了。打卡记录只存在你自己的浏览器里 |

<div align="center">
<img src="docs/desktop.png" width="640" alt="电脑版：第九章，斯蒂芬讲到莎士比亚的伦敦"> <img src="docs/phone.png" width="210" alt="手机版：地图在上，伴读在下">
</div>

## 做到哪了

**第 1–16 章能读了：** 243 个场景，1255 段伴读，2,569 条注释，504 个地点，53 张照片。第 17、18 章现在只有时间、地点和一句话简介。

用之前要知道：

- **伴读和注释是 Claude 写的，** 又让另外的 Claude 逐句对着英文挑错改过，没有经过乔伊斯专家审校。书外的史实也上网核过，没查实的列在 `research/`。
- 有争议的地点会标出来。有些路线书里没写，是按街名和研究者的说法估的。
- 还没在真 iPhone 上试过，定位只用模拟的位置测过。
- 第 2–12 章查过的来源和没查实的地方，都写在 [`research/`](research/) 里。

## 想帮忙

最有用的是**挑错**：哪句说错了，哪个点标偏了，哪张老照片你认得。[开一个 issue](https://github.com/Nik1as1/ulysses-dublin-map/issues)，写上第几章和那句话就行。住在都柏林、能去现场看一眼的，更欢迎。

要改内容，看 `app/data/`：`ep01.js` 到 `ep12.js` 是伴读，`places.js` 是地点。改完跑 `python3 -I scripts/check.py`，它会核对引文、行号和地点。

<details>
<summary><b>在手机上用</b></summary>

用手机浏览器打开[在线版](https://nik1as1.github.io/ulysses-dublin-map/)。iPhone 在 Safari 里点“分享”，再点“添加到主屏幕”，就能像 App 一样用。

自己跑的那一份也能给手机看：在 Mac 上双击 `手机打开.command`，手机连同一个 Wi-Fi，用相机扫码。只在自己家的 Wi-Fi 用。

打卡记录只存在当时用的浏览器里，换手机、换网址前，先在“地点和打卡”里导出。

</details>

## 用了谁的东西

英文是[古登堡计划](https://www.gutenberg.org/ebooks/4300)的公版文字。老地图来自[苏格兰国家图书馆](https://maps.nls.uk/)，现代地图来自 [OpenFreeMap](https://openfreemap.org/) 和 [OpenStreetMap](https://www.openstreetmap.org/copyright)，地图程序是 [MapLibre](https://maplibre.org/)。每张照片的作者和许可见 [CREDITS.md](CREDITS.md)。

## 许可

- **代码：** [MIT](LICENSE)，随便用，保留署名就行。
- **伴读、注释、地点说明和 `research/`：** [CC BY-SA 4.0](LICENSE-CONTENT)，可以转载、可以改，要署名，改过的也用同样的许可。
- **不在上面两条里的：** 英文原文是公版；照片、地图、字体和 MapLibre 各按各的许可；一部分地点坐标来自 OpenStreetMap，按 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) 使用。细节见 [CREDITS.md](CREDITS.md)。

如果它帮你多读了一章，点个 ⭐，让下一个卡在第三章的人也能找到。
