import asyncio
import csv
import re
from playwright.async_api import async_playwright

STAT_ALIASES = {
    "Rank": ["Rank", "Rarity", "评级", "評級"],
    "Specialty": ["Specialty", "特性"],
    "HP": ["HP", "Max HP", "生命值"],
    "ATK": ["ATK", "Attack", "攻击力", "攻擊力"],
    "DEF": ["DEF", "Defense", "防御力", "防禦力"],
    "Impact": ["Impact", "冲击力", "衝擊力"],
    "CRIT Rate": ["CRIT Rate", "Crit Rate", "暴击率", "暴擊率"],
    "CRIT DMG": ["CRIT DMG", "Crit DMG", "暴击伤害", "暴擊傷害"],
    "Anomaly Mastery": ["Anomaly Mastery", "异常掌控", "異常掌控"],
    "Anomaly Proficiency": ["Anomaly Proficiency", "异常精通", "異常精通"],
    "PEN Ratio": ["PEN Ratio", "Pen Ratio", "穿透率"],
    "Energy Regen": [
        "锐能自动累积", "銳能自動累積",            # 鋒御替代屬性
        "分贝回复", "分貝回復", "Decibel Regen",   # 命破替代屬性
        "Energy Regen", "能量自动回复", "能量自動回復",
    ],
}
# 需要是「數字或百分比」的欄位
NUMERIC_STATS = {
    "HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG",
    "Anomaly Mastery", "Anomaly Proficiency", "PEN Ratio", "Energy Regen"
}

def extract_value_from_text(col: str, text: str) -> str:
    t = text.replace(",", "").strip()
    if "Version Diff" in t or "BEFORE" in t:
        return ""
    if col in NUMERIC_STATS:
        # 只抓數字（含小數點與百分比），直接無視 ›、/ 等符號
        matches = re.findall(r"\d+(?:\.\d+)?%?", t)
        return matches[-1] if matches else ""
    else:
        # Rank 或 Specialty
        for noise in ["›", "/"]:
            t = t.replace(noise, " ")
        t = re.sub(r"\s+", " ", t).strip()
        return t if len(t) <= 20 else ""

async def extract_stat(page, col: str, aliases: list[str]) -> str:
    for label in aliases:
        # 往後找最多 5 個兄弟節點，跳過 ›、/ 等符號
        for offset in range(1, 6):
            loc = page.locator(f"xpath=//*[normalize-space(text())='{label}']/following-sibling::*[{offset}]").first
            if await loc.count() > 0:
                val = extract_value_from_text(col, await loc.inner_text())
                if val:
                    return val

        # 備援：抓父層同一列的全部文字，再把標籤字樣拿掉後取數字
        row_loc = page.locator(f"xpath=//*[normalize-space(text())='{label}']/parent::*").first
        if await row_loc.count() > 0:
            raw = await row_loc.inner_text()
            if "Version Diff" not in raw and len(raw) < 80:
                cleaned = re.sub(re.escape(label), "", raw, flags=re.IGNORECASE)
                val = extract_value_from_text(col, cleaned)
                if val:
                    return val
    return ""

async def fetch_one(sem, context, char_id):
    async with sem:
        page = await context.new_page()
        await page.route(
            "**/*",
            lambda route: route.abort()
            if route.request.resource_type in ["image", "font", "media"]
            else route.continue_()
        )
        url = f"https://zzz.nanoka.cc/character/{char_id}"
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=15000)
            await page.wait_for_selector("h1", timeout=4000)
            await page.wait_for_timeout(600)

            name = (await page.locator("h1").first.inner_text()).strip()
            row = {"ID": char_id, "Agent": name}

            for col, aliases in STAT_ALIASES.items():
                row[col] = await extract_stat(page, col, aliases)

            # 最後備援：從 main 文字行中找標籤，往後掃描最多 3 行（跳過 › / 等純符號行）
            if any(not row[k] for k in NUMERIC_STATS):
                lines = [re.sub(r"\s+", " ", x).strip() for x in (await page.locator("main").inner_text()).splitlines()]
                lines = [x for x in lines if x and "Version Diff" not in x]
                for col, aliases in STAT_ALIASES.items():
                    if row[col]:
                        continue
                    for i, line in enumerate(lines):
                        if any(line.lower() == a.lower() for a in aliases):
                            for j in range(i + 1, min(i + 4, len(lines))):
                                val = extract_value_from_text(col, lines[j])
                                if val:
                                    row[col] = val
                                    break
                            if row[col]:
                                break

            print(f"✓ {char_id} {name} | HP={row['HP']} Impact={row['Impact']} CR={row['CRIT Rate']} CD={row['CRIT DMG']}")
            return row
        except Exception:
            print(f"✗ 跳過: {char_id}")
            return None
        finally:
            await page.close()

async def main():
    sem = asyncio.Semaphore(5)
    char_ids = list(range(1001, 2002, 10))
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(locale="en-US")
        raw = await asyncio.gather(*(fetch_one(sem, context, cid) for cid in char_ids))
        await browser.close()

    rows = sorted([r for r in raw if r], key=lambda x: x["ID"])
    fields = ["ID", "Agent"] + list(STAT_ALIASES.keys())
    with open("zzz_agents_lv60_fixed.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"\n完成：{len(rows)} 筆 -> zzz_agents_lv60_fixed.csv")

if __name__ == "__main__":
    asyncio.run(main())