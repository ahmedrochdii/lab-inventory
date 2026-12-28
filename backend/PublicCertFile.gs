/**
 * PublicCertFile.gs - serve the certificate PDF for one lot through the app.
 * No Drive sharing, no shareable link, the folder stays private.
 *
 * Called from doPost as fn=publicCertFile with the QR query as the only argument.
 * Reuses the backend's own certificate matcher (coaMatch_) so the naming rules
 * are the same ones the app already uses, and so a certificate for a different
 * code can never attach.
 *
 * Rules: only a lot that exists can produce a file; the match must be unique -
 * if the Purchased and Dispensed folders each yield a different file, nothing is
 * served; the file is capped at 20 MB; calls are capped per hour; every failure
 * returns {found:false} with no detail.
 */
function publicCertFile(q) {
  try {
    var item = null;
    try {
      var r = publicCert(q);
      if (r && r.items && r.items.length === 1) item = r.items[0];
    } catch (e) { item = null; }
    if (!item) return { found: false };

    var cache = CacheService.getScriptCache();
    var ck = 'pcf' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
    var used = Number(cache.get(ck) || 0);
    if (used >= 200) return { found: false };
    cache.put(ck, String(used + 1), 3600);

    var file = null;

    // 1. If the row carries the file itself, that is the exact one.
    var direct = '';
    try { direct = String(item.certLink || '') || String(item.certName || ''); } catch (e) {}
    var fid = '';
    try { fid = fileIdFrom_(direct); } catch (e) { fid = ''; }
    if (fid) { try { file = DriveApp.getFileById(fid); } catch (e) { file = null; } }

    // 2. Otherwise use the backend's own matcher, and only accept a single answer.
    if (!file) {
      var found = [];
      [0, 1].forEach(function (whFlag) {
        var f = null;
        try { f = coaMatch_(whFlag, item.lot || item.qc || '', item.qc || '', item.name || ''); } catch (e) { f = null; }
        if (f) found.push(f);
      });
      var ids = {};
      var distinct = [];
      found.forEach(function (f) { var id = f.getId(); if (!ids[id]) { ids[id] = 1; distinct.push(f); } });
      if (distinct.length !== 1) return { found: false };
      file = distinct[0];
    }

    var size = file.getSize();
    if (!size || size > 20 * 1024 * 1024) return { found: false };
    var blob = file.getBlob();
    return {
      found: true,
      name: file.getName(),
      mime: blob.getContentType() || 'application/pdf',
      size: size,
      b64: Utilities.base64Encode(blob.getBytes())
    };
  } catch (e) {
    return { found: false };
  }
}
