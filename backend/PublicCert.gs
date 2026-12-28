/**
 * PublicCert.gs - read-only certificate lookup for printed QR codes.
 *
 * Purpose: a printed label or certificate carries one QR. A signed-in app user
 * gets the material card. Everyone else (the person holding the paper) must get
 * a plain read-only page: material name, code, lot, QC, supplier, MFG, EXP,
 * status and the certificate itself.
 *
 * Hard rules this function obeys:
 *  - read only. It never writes to any sheet.
 *  - no quantities, no balances, no takers, no user names, no emails.
 *  - no access code needed, so it must never expose anything beyond the list above.
 *
 * Hookup in doGet (one line, next to the other actions):
 *     if (act === 'pcert') return ContentService
 *       .createTextOutput(JSON.stringify(publicCertLookup_(e.parameter.q)))
 *       .setMimeType(ContentService.MimeType.JSON);
 *   (replace `act` and `e.parameter.q` with whatever doGet already calls them.)
 */

var PCERT_APP_SHEET = '1GUJNGPNI0YcvSCI6OwLqE-osCKZmca0M5GE6opODj6c'; // app data sheet (Settings lives here)
var PCERT_TABS = ['Purchased Inventory', 'Dispensed Inventory', 'Warehouse Inventory'];
var PCERT_MAX = 3; // how many matching rows to return

function publicCertLookup_(q) {
  var needle = String(q || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (!needle) return { ok: false, reason: 'empty' };

  var trackerId = '';
  try {
    var app = SpreadsheetApp.openById(PCERT_APP_SHEET);
    var st = app.getSheetByName('Settings');
    if (st) {
      var rows = st.getRange(1, 1, Math.max(20, st.getLastRow()), 2).getValues();
      for (var i = 0; i < rows.length; i++) {
        if (String(rows[i][0]).trim().toLowerCase() === 'tracker_id') {
          trackerId = String(rows[i][1]).trim();
          break;
        }
      }
    }
  } catch (e) {}
  if (!trackerId) return { ok: false, reason: 'no-tracker' };

  var tracker;
  try { tracker = SpreadsheetApp.openById(trackerId); }
  catch (e) { return { ok: false, reason: 'tracker-unreadable' }; }

  var hits = [];
  for (var t = 0; t < PCERT_TABS.length && hits.length < PCERT_MAX; t++) {
    var sh = tracker.getSheetByName(PCERT_TABS[t]);
    if (!sh) continue;
    var data = sh.getDataRange().getValues();
    if (data.length < 3) continue;

    var head = data[1].map(function (h) { return String(h).trim().toLowerCase(); });
    function col(names) {
      for (var n = 0; n < names.length; n++) {
        var k = head.indexOf(names[n]);
        if (k >= 0) return k;
      }
      return -1;
    }
    var cName = col(['material name', 'name']);
    var cCode = col(['material code', 'code']);
    var cWh   = col(['wh code', 'tracker code']);
    var cLot  = col(['lot no. / qc no.', 'lot no', 'lot', 'batch']);
    var cQc   = col(['qc no.', 'qc', 'qc number']);
    var cSup  = col(['supplier']);
    var cMfg  = col(['mfg date', 'manufacture date']);
    var cExp  = col(['exp date', 'expiry', 'expiry date']);
    var cStat = col(['status']);
    var cCert = col(['certificate', 'coa']);
    if (cName < 0) continue;

    for (var r = 2; r < data.length && hits.length < PCERT_MAX; r++) {
      var row = data[r];
      var name = String(cName >= 0 ? row[cName] : '').trim();
      if (!name) continue;
      var lot = String(cLot >= 0 ? row[cLot] : '').trim();
      var qc  = String(cQc >= 0 ? row[cQc] : '').trim();
      var wh  = String(cWh >= 0 ? row[cWh] : '').trim();

      var exact = (lot && lot.toLowerCase() === needle) ||
                  (qc && qc.toLowerCase() === needle) ||
                  (wh && wh.toLowerCase() === needle);
      var loose = !exact && name.toLowerCase().indexOf(needle) >= 0;
      if (!exact && !loose) continue;

      var certRaw = cCert >= 0 ? String(row[cCert]).trim() : '';
      var certLink = /^https?:\/\//i.test(certRaw) ? certRaw : '';
      hits.push({
        tab: PCERT_TABS[t],
        name: name,
        code: cCode >= 0 ? String(row[cCode]).trim() : '',
        lot: lot,
        qc: qc,
        supplier: cSup >= 0 ? String(row[cSup]).trim() : '',
        mfg: cMfg >= 0 ? String(row[cMfg]).trim() : '',
        exp: cExp >= 0 ? String(row[cExp]).trim() : '',
        status: cStat >= 0 ? String(row[cStat]).trim() : '',
        certLink: certLink,
        certName: certLink ? '' : certRaw
      });
    }
  }

  return { ok: true, query: q, count: hits.length, items: hits };
}
