function escapeHtml(s) {
  return s.replace(/[&<>\"']/g, function (c) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c];
  });
}

function buildHtmlPreview(data) {
  const { from, to, message } = data;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Love from ${escapeHtml(
    from
  )}</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial;margin:0;background:linear-gradient(180deg,#fff2f6,#fff);display:flex;align-items:center;justify-content:center;height:100vh;color:#333} .box{padding:24px;border-radius:16px;background:#fff;border:1px solid rgba(255,92,138,0.06);box-shadow:0 8px 20px rgba(0,0,0,0.06);max-width:480px;width:92%} h2{margin:0 0 8px 0;color:#ff4770} p{margin:0 0 8px 0;font-size:16px} .heart{width:90px;height:90px;margin:12px auto;transform:rotate(-45deg)} .heart:before,.heart:after{content:"";display:block;width:90px;height:90px;border-radius:50%;background:#ff5c8a;position:relative;display:inline-block} .heart:before{transform:translate(-45px,-45px)} .heart:after{transform:translate(0px,0px)}</style></head><body><div class="box"><h2>ถึง ${escapeHtml(
    to
  )}</h2><p>${escapeHtml(
    message
  )}</p><div class="heart" aria-hidden="true"></div><p style="text-align:right;color:#999;margin-top:12px">ส่งจาก — ${escapeHtml(
    from
  )}</p></div></body>
</html>`;
}

function makeDataUrl(html) {
  return "data:text/html;charset=utf-8," + encodeURIComponent(html);
}

const shareBtn = document.getElementById("shareBtn");
const previewBtn = document.getElementById("previewBtn");
const resultArea = document.getElementById("resultArea");

function getFormData() {
  return {
    from: document.getElementById("fromName").value.trim() || "คนส่ง",
    to: document.getElementById("toName").value.trim() || "คนที่คุณชอบ",
    message: document.getElementById("message").value.trim() || "คิดถึงนะ ❤",
  };
}

previewBtn.addEventListener("click", () => {
  const html = buildHtmlPreview(getFormData());
  const w = window.open();
  w.document.write(html);
  w.document.close();
});

shareBtn.addEventListener("click", async () => {
  const data = getFormData();
  const html = buildHtmlPreview(data);

  // If navigator.canShare + files is available (some browsers), try to share a file
  try {
    if (navigator.share) {
      // create a blob and share URL fallback
      const blob = new Blob([html], { type: "text/html" });
      const file = new File([blob], "love.html", { type: "text/html" });
      // Some browsers accept files directly, others accept URL; try files first
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Love Message",
          text: data.message,
        });
        resultArea.innerHTML =
          '<div class="link-sent">แชร์สำเร็จ — ลองดูแอพแชร์ของคุณ</div>';
        return;
      }
      // fallback: create object URL and share link
      const url = URL.createObjectURL(blob);
      await navigator.share({
        title: `Love to ${data.to}`,
        text: data.message,
        url,
      });
      resultArea.innerHTML =
        '<div class="link-sent">แชร์สำเร็จ — ลิงก์ถูกสร้างแล้ว</div>';
      return;
    }
  } catch (e) {
    console.warn("Share error", e);
  }

  // Fallback: create a data URL and copy to clipboard
  try {
    const dataUrl = makeDataUrl(html);
    // Try Clipboard API
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(dataUrl);
      resultArea.innerHTML =
        '<div class="link-sent">คัดลอกลิงก์ (data URL) ไปที่คลิปบอร์ดแล้ว — วางในแชทเพื่อส่ง</div>';
    } else {
      // open the data URL in a new tab so user can save / share
      const w = window.open(dataUrl);
      if (w)
        resultArea.innerHTML =
          '<div class="link-sent">เปิดตัวอย่างแล้ว — กดแชร์จากหน้าใหม่หรือคัดลอก URL</div>';
      else
        resultArea.innerHTML =
          '<div class="link-sent">ไม่สามารถเปิดแท็บใหม่ได้ — ให้บันทึกไฟล์ HTML แล้วส่ง</div>';
    }
  } catch (err) {
    console.error(err);
    resultArea.innerHTML =
      '<div class="link-sent">เกิดข้อผิดพลาด ขอลองอีกครั้ง</div>';
  }
});
