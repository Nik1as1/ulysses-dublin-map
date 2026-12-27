# 来源和许可 · Credits

## 本项目自己的部分

代码用 MIT（`LICENSE`），伴读、注释、地点说明和 `research/` 用 CC BY-SA 4.0（`LICENSE-CONTENT`），署名写 Niklas Song，附上 https://github.com/Nik1as1/ulysses-dublin-map 。下面这些不在这两个许可里，各按各的。

## 文字、地图、程序

- **英文原文 / Text：** Project Gutenberg，[Ulysses, #4300](https://www.gutenberg.org/ebooks/4300)，公版。每段的通用行号参照 [Open Editions](https://github.com/open-editions/corpus-joyce-ulysses-tei) 的版本对出来；那一版的文字有版权声明，这里没有收录。要重跑 `scripts/build_text.py`，请自己去那里下载，放进 `source/tei/`。
- **老地图 / Old map：** 英国军械测量局六英寸图，1906–09 年修订，Courtesy of the National Library of Scotland，<https://maps.nls.uk/>。仓库里不含地图文件，打开网页时（在线版也一样）才从对方的服务器读取；演示图里能看到一小部分。爱尔兰这一层的再利用条款还没有向图书馆确认，要拿去商用或另外发布，请先问他们。
- **现代地图 / Modern map：** [OpenFreeMap](https://openfreemap.org/)，© [OpenMapTiles](https://openmaptiles.org/)，数据来自 © [OpenStreetMap](https://www.openstreetmap.org/copyright) 贡献者。
- **地点坐标：** 一部分取自 OpenStreetMap，按 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) 使用；其余参照研究资料和老地图定的。
- **地图程序：** [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js)，许可见 `app/vendor/LICENSE.txt`。
- **英文字体：** Atkinson Hyperlegible Next，SIL OFL，许可见 `app/vendor/fonts/OFL.txt`。

## 照片 / Photos

都来自维基共享资源。标着 CC BY-SA 的，改过的版本也按同一个许可提供。

| 文件 | 年份 | 作者 | 许可 | 改动 | 出处 |
|---|---|---|---|---|---|
| `tower_old.jpg` | 约 1900 年 | William Lawrence 照相馆 | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Sandycove,_Dublin.jpg) |
| `tower_now.jpg` | 2011 年 | YvonneM | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Sandycove_with_James_Joyce_Tower.JPG) |
| `tower_close.jpg` | 2011 年 | YvonneM | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:James_Joyce_Tower_01.JPG) |
| `tower_room.jpg` | 2019 年 | Rrburke | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:James_Joyce_Tower_and_Museum,_living_area_(1).jpg) |
| `tower_roof.jpg` | 2009 年 6 月 16 日 | Eytan6 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:View_from_joyce_tower1.JPG) |
| `fortyfoot_now.jpg` | 2018 年 | Aleks Scholz | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Steps_at_the_Forty_Foot_Bathing_Place_-_geograph.org.uk_-_6312431.jpg) |
| `kingstown_old.jpg` | 约 1903 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:D%C3%BAn_Laoghaire_-_Kingsown_Harbour_circa_1903.jpg) |
| `kingstown_now.jpg` | 2013 年 | Sabrina Manfield | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:View_of_Dun_Laoghaire_from_Ferris_Wheel.JPG) |
| `mailboat_old.jpg` | 1896–1914 年 | Robert French | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Robert_French_-_Royal_Mail_Steam_Ship_Ulster.jpg) |
| `goat_old.jpg` | 1865–1914 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Goat_Castle_and_Queen%27s_Hotel,_Dalkey.jpg) |
| `goat_now.jpg` | 2016 年 | Mike Searle | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Castles_of_Leinster,_Goat_Castle,_Dalkey,_Co._Dublin_-_geograph.org.uk_-_5029167.jpg) |
| `sorrento_old.jpg` | 1880–1900 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Sorrento_Terrace,_Dalkey_(and_Dalkey_Island)_(21431963489).jpg) |
| `sorrento_now.jpg` | 1993 年 | Christopher Hilton | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 裁切、缩放，提亮 | [原图](https://commons.wikimedia.org/wiki/File:Sorrento_Terrace,_Dalkey_-_geograph.org.uk_-_3302638.jpg) |
| `island_old.jpg` | 1913 年 | Edmund F. Arras | Public domain | 裁切、缩放，转成黑白 | [原图](https://commons.wikimedia.org/wiki/File:Dalkey_Island_-_DPLA_-_571796f9fb9677be8094963522b7b055.jpg) |
| `island_now.jpg` | 2006 年 | Passps | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Dalkey_Island_from_Coliemore_Harbour_2.jpg) |
| `howth_old.jpg` | 约 1894–1897 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:General_View,_Dalkey,_Co._Dublin_(36593797624).jpg) |
| `howth_now.jpg` | 2010 年 | Cqui | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Baie_de_Dublin.jpg) |
| `bray_old.jpg` | 1890–1900 年 | 作者不详 | Public domain | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Bray,_II._County_Wicklow,_Ireland-LCCN2002717310.jpg) |
| `bray_now.jpg` | 2008 年 | Spircle | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 裁切、缩放 | [原图](https://commons.wikimedia.org/wiki/File:Esplanade,_Bray_Co._Wicklow.JPG) |
| `strand_old.jpg` | 1890–1910 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Tram_on_Strand_Road,_Sandymount,_Dublin.jpg) |
| `strand_now.jpg` | 2007 年 | Sarah777 at English Wikipedia | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:IMG_SandymountStrabd1461.jpg) |
| `pigeon_old.jpg` | 1835 年版画 | A. Duncan 画，Clayton 刻 | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Pigeon-House,_looking_from_the_Light-House,_South_Wall,_Dublin,_1835_(IA_jstor-30003665)_(page_1_crop).jpg) |
| `pigeon_now.jpg` | 2023 年 | Gerald England | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Poolbeg_Generating_Station_-_geograph.org.uk_-_7493922.jpg) |
| `eccles_now.jpg` | 2018 年 | William Murphy | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Eccles_Street,_Dublin_September_2018.jpg) |
| `eccles_door.jpg` | 2008 年 | Pointillist | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Entrance_to_7_Eccles_Street_at_the_James_Joyce_Centre_Dublin.jpg) |
| `stgeorge_now.jpg` | 2015 年 | William Murphy | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:ST._GEORGE%27S_CHURCH_(DUBLIN_CITY)_REF-1085778.jpg) |
| `hallows_old.jpg` | 约 1865–1914 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:St._Andrew%27s_Church,_Westland_Row,_Dublin_(Come_on_lads,_let%27s_be_having_you%3F).jpg) |
| `hallows_now.jpg` | 2018 年 | Antony-22 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:St._Andrew%27s_Church_Dublin_2018.jpg) |
| `sweny_now.jpg` | 2020 年 | Ridiculopathy | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Sweny%27s_Pharmacy,_Lincoln_Place,_Dublin.jpg) |
| `sweny_in.jpg` | 2023 年 | Ridiculopathy | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:The_interior_of_Sweny%27s_pharmacy,_Lincoln_Place,_Dublin,_Ireland_01.jpg) |
| `westland_old.jpg` | 1917 年 6 月 | Keogh Brothers 照相馆 | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Waiting_on_Westland_Row_(8505718647).jpg) |
| `ocstatue_old.jpg` | 1889–1892 年 | William Lawrence 照相馆 | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Written_out_of_history_O%27Connell_Monument_Dublin_(7095659849).jpg) |
| `octower_now.jpg` | 2025 年 | Karlunun | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:GlasnevinCem_Dublin_OConnellTower_NW_155_IMG_20250804_0915.jpg) |
| `ocvault_now.jpg` | 2025 年 | Marathon | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Entrance_to_Daniel_O%27Connell%27s_vault_in_Glasnevin_Cemetery_-_geograph.org.uk_-_8162114.jpg) |
| `gpo_old.jpg` | 约 1900 年 | William Lawrence 照相馆 | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:G.P.O._and_Nelson%27s_Pillar,_Sackville_St,_Dublin_by_Lawrence.jpg) |
| `pillar_top.jpg` | 约 1921 年 | 作者不详，爱尔兰国家图书馆藏 | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:View_from_top_of_Nelson%27s_Pillar,_Sackville_Street_(O%27Connell_Street),_Dublin_(5786212550).jpg) |
| `metropole_old.jpg` | 1893–1900 年 | Robert French | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Metropole_Hotel,_Dublin.jpg) |
| `ocbridge_old.jpg` | 1890–1900 年 | 作者不详，美国国会图书馆藏 | Public domain | 裁边、缩小 | [原图](https://commons.wikimedia.org/wiki/File:Sackville_Street_and_O%27Connell_Bridge,_Dublin._County_Dublin,_Ireland-LCCN2002717398.jpg) |
| `ballast_now.jpg` | 2023 年 | Conoronmaps | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Ballast_House,_Aston_Quay.jpg) |
| `college_old.jpg` | 1890–1900 年 | 作者不详，美国国会图书馆藏 | Public domain | 裁边、缩小 | [原图](https://commons.wikimedia.org/wiki/File:College_Green,_Dublin._County_Dublin,_Ireland-LCCN2002717401.jpg) |
| `brownthomas_old.jpg` | 1887 年版画 | 《都柏林的工商业》插图，W. Miller 画 | [No restrictions](https://www.flickr.com/commons/usage/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Brown_Thomas_1887.jpg) |
| `davy_now.jpg` | 2004 年 | DanMS | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:DavyByrnesPubDublin.jpg) |
| `museum_now.jpg` | 2024 年 | Holger Uwe Schmitt | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Irisches_Nationalmuseum_f%C3%BCr_Arch%C3%A4ologie_in_Dublin,_Irland_(au%C3%9Fen)_2024-07-22.jpg) |
| `nli_old.jpg` | 1907 年出版 | 瑞典《北欧百科全书》插图 | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Dublin,_Nationalbiblioteket,_Nordisk_familjebok.jpg) |
| `nli_portico.jpg` | 2013 年 | Jean Housen | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:20130810_dublin216.JPG) |
| `nli_stairs.jpg` | 2020 年 | Sailko | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Dublino,_national_library_of_ireland,_atrio_01.jpg) |
| `nli_dome.jpg` | 2023 年 | PineTreeBlues | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:NLI_Reading_Room.jpg) |
| `kildare_old.jpg` | 1897–1904 年 | J. J. Clarke | [No restrictions](https://www.flickr.com/commons/usage/) | 裁边、缩小 | [原图](https://commons.wikimedia.org/wiki/File:Kildare_Street,_Dublin.jpg) |
| `cottage_old.jpg` | 1890–1900 年 | 作者不详，美国国会图书馆藏 | Public domain | 裁边、缩小 | [原图](https://commons.wikimedia.org/wiki/File:Ann_Hathaway%27s_Cottage,_Stratford-on-Avon,_England-LCCN2002708134.jpg) |
| `cottage_now.jpg` | 2022 年 | Philip Halling | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Anne_Hathaway%27s_Cottage_-_geograph.org.uk_-_7228019.jpg) |
| `globe_old.jpg` | 十七世纪版画 | 可能是 C. J. Visscher | Public domain | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:The_Globe_Theatre_from_the_Long_Antwerp_View_of_London.jpg) |
| `globe_plaque.jpg` | 2021 年 | Ethan Doyle White | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Plaque_marking_the_Location_of_the_Globe_Theatre_(01).jpg) |
| `newplace_now.jpg` | 2024 年 | Philip Halling | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 缩小 | [原图](https://commons.wikimedia.org/wiki/File:Knot_Garden_in_New_Place_-_geograph.org.uk_-_7753629.jpg) |
