# 途划 Atlas · TravelChart Atlas

Atlas is the redesigned, no-account H5 trial. It keeps the existing demo planner and sample destinations, while giving discovery, planning and the itinerary library a new bilingual interface. Neither the production UniApp entry nor the legacy H5 trial build is replaced in source.

## Build and try

```sh
npm run build:atlas
python -m http.server 4173 --directory dist/atlas
```

Open http://localhost:4173. The demo uses static sample data for Qingdao, Hangzhou and Chengdu. It does not use live prices, opening hours, traffic, bookings, or real accounts. It stores itineraries locally and does not send them to a service. Use the same browser and origin to retain access to saved data. The supported H5 trial is separate from native app and production API verification.

## What changed for a traveler

- Search by city or place in either language. Select a result to make it the first stop, then adjust the city, dates, group size and pace.
- Preview a day-by-day itinerary, save it locally, reopen, duplicate, edit or delete it. Regenerating a saved plan updates it; duplicate first if you want to keep the original.
- Manage the interface language separately from the itinerary. Download a JSON backup of saved demo trips or preview a restore; duplicates are skipped and conflicting versions are added as copies rather than overwriting the original. Backups contain dates and destinations and are not encrypted.
- Use the navigation from a narrow phone screen or a keyboard. Subtle route and state transitions respect the system's reduced-motion preference.

Run `node --test` for fixture, calendar, language, and backup regressions. Recheck the end-to-end guest flow in a browser at both a narrow and a wide viewport before publishing. Authenticated accounts, live API adapters, third-party travel data and native builds are outside this guest-trial release.

### 景点实景照片 / Location photography

首页的景点照片来自 Wikimedia Commons，打包在 `assets/photos/`，不依赖第三方图床。每张照片的原始文件、作者和许可记录在 [照片清单](assets/photos/credits.json)，构建时生成首页链接的中英照片来源页。照片做了裁切、缩放和 WebP 转换，并各自沿用原许可；项目的 MIT 代码许可不涵盖这些照片。

Explore ships local photographs from Wikimedia Commons. The [photo manifest](assets/photos/credits.json) records the source, creator and license and generates the bilingual credits page during the build. Photos were cropped, resized and converted to WebP. Their individual licenses, not the code's MIT license, apply.

首页的城市封面与可规划的试用景点分开。上海、杭州、北京、青岛、成都各有两张不同的实拍封面；明亮加载日景，暗夜加载夜景。主题和封面选择只保存在当前浏览器。上海和北京目前仅提供城市封面，行程试用仍为青岛、杭州、成都。封面署名见 [城市封面清单](assets/landmarks/credits.json)。

City covers are independent of the demo itinerary catalog. Five cities have separate daytime and nighttime photographs, and theme and cover preferences are local. Shanghai and Beijing are currently cover-only. See the [cover credits](assets/landmarks/credits.json).
