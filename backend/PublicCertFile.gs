/**
 * PublicCertFile.gs - serve the certificate PDF for one lot, without making any
 * Drive file public and without minting a shareable link.
 *
 * Called from doPost as fn=publicCertFile with one argument, the same query the
 * QR carries (lot, QC, batch, tracker code or material name).
 *
 * Rules:
 *  - resolves the material through publicCert() so only a lot that exists can
 *    ever produce a file;
 *  - looks inside the COA folder from Settings (coa_folder_id) and its
 *    subfolders, and accepts a file only when its name carries the lot (or QC)
 *    exactly AND the material name, code or QC also appears in that name;
 *  - if more than one file matches, serves nothing: a near-match is worse than
 *    no match;
 *  - returns base64 bytes for the app to open, so the folder stays private;
 *  - caps file size and call rate, and never throws.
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

    var folderId = String(settingsMap_().coa_folder_id || '').trim();
    if (!folderId) return { found: false };
    var root;
    try { root = DriveApp.getFolderById(folderId); } catch (e) { return { found: false }; }

    var wantLot = normToken_(item.lot || item.qc || '');
    var wantQc = normToken_(item.qc || '');
    var wantName = normToken_(item.name || '');
    var wantCode = normToken_(item.code || '');
    if (!wantLot && !wantQc) return { found: false };

    var matches = [];
    var scanned = 0;
    function consider(files) {
      while (files.hasNext() && scanned < 3000) {
        scanned++;
        var f = files.next();
        var fn = normToken_(f.getName());
        if (!fn) continue;
        var carriesLot = (wantLot && fn.indexOf(wantLot) >= 0) || (wantQc && fn.indexOf(wantQc) >= 0);
        if (!carriesLot) continue;
        var carriesWho = (wantName && wantName.length > 4 && fn.indexOf(wantName) >= 0) ||
                         (wantCode && wantCode.length > 3 && fn.indexOf(wantCode) >= 0);
        if (!carriesWho) continue;
        matches.push(f);
      }
    }
    consider(root.getFiles());
    var subs = root.getFolders();
    while (subs.hasNext() && scanned < 3000) {
      var sub = subs.next();
      try { consider(sub.getFiles()); } catch (e) {}
    }

    if (matches.length !== 1) return { found: false };
    var file = matches[0];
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

// lowercase, keep letters and digits only: "COA RM250531 (Sacubitril).pdf" -> "coarm250531sacubitrilpdf"
function normToken_(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, '');
}
