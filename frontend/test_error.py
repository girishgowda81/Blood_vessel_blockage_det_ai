import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        with open("console_errors.txt", "w") as f:
            page.on("console", lambda msg: f.write(f"Console {msg.type}: {msg.text}\n"))
            page.on("pageerror", lambda exc: f.write(f"PageError: {exc}\n"))
            
            try:
                await page.goto("http://localhost:5173")
                await asyncio.sleep(2)
            except Exception as e:
                f.write(f"Navigation Error: {e}\n")
                
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
