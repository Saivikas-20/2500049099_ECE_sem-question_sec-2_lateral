(function () {
  "use strict";

  var STORAGE_KEY = "business-contact-book.v1";

  var SAMPLE = [
    { name: "Priya Sharma", address: "12 MG Road, Bengaluru, KA 560001", email: "priya.sharma@example.com", phone: "+91 98765 43210" },
    { name: "Daniel Okafor", address: "48 Marina Bay St, Singapore 018956", email: "d.okafor@example.com", phone: "+65 6123 4567" },
    { name: "Maria Gonzalez", address: "221 Calle Mayor, Madrid 28013", email: "maria.g@example.com", phone: "+34 91 123 45 67" }
  ];

  var contacts = load();
  var editingId = null;

  var $ = function (id) { return document.getElementById(id); };
  var rowsEl = $("rows"), emptyEl = $("empty"), countEl = $("count");
  var searchEl = $("search"), fieldEl = $("field"), sortEl = $("sort");
  var dialog = $("dialog"), form = $("form");

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore and fall back to samples */ }
    return SAMPLE.map(function (c, i) {
      return Object.assign({ id: uid(), created: Date.now() + i }, c);
    });
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); } catch (e) { /* storage unavailable */ }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function highlight(text, query) {
    var safe = esc(text);
    if (!query) return safe;
    var re = new RegExp("(" + escRe(esc(query)) + ")", "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }

  function digits(s) { return String(s).replace(/\D/g, ""); }

  function matches(c, q, field) {
    if (!q) return true;
    var needle = q.toLowerCase();
    var fields = field === "all" ? ["name", "address", "email", "phone"] : [field];
    return fields.some(function (f) {
      var val = String(c[f] || "").toLowerCase();
      if (val.indexOf(needle) !== -1) return true;
      // let phone searches ignore spaces, dashes and brackets
      if (f === "phone") {
        var nd = digits(q);
        return nd.length > 0 && digits(val).indexOf(nd) !== -1;
      }
      return false;
    });
  }

  function render() {
    var q = searchEl.value.trim();
    var field = fieldEl.value;
    var sort = sortEl.value;

    var list = contacts.filter(function (c) { return matches(c, q, field); });

    list.sort(function (a, b) {
      if (sort === "newest") return b.created - a.created;
      var cmp = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      return sort === "name-desc" ? -cmp : cmp;
    });

    // only highlight text in the fields being searched
    var hl = function (f, text) {
      return highlight(text, field === "all" || field === f ? q : "");
    };

    rowsEl.innerHTML = list.map(function (c) {
      return "<tr>" +
        "<td>" + hl("name", c.name) + "</td>" +
        "<td>" + hl("address", c.address || "") + "</td>" +
        '<td><a href="mailto:' + esc(c.email) + '">' + hl("email", c.email) + "</a></td>" +
        '<td><a href="tel:' + esc(c.phone.replace(/[^\d+]/g, "")) + '">' + hl("phone", c.phone) + "</a></td>" +
        '<td class="actions">' +
          '<button class="btn small" data-act="edit" data-id="' + esc(c.id) + '">Edit</button>' +
          '<button class="btn small danger" data-act="del" data-id="' + esc(c.id) + '">Delete</button>' +
        "</td></tr>";
    }).join("");

    emptyEl.hidden = list.length > 0;
    countEl.textContent = "Showing " + list.length + " of " + contacts.length + " contact" + (contacts.length === 1 ? "" : "s");
  }

  function openDialog(contact) {
    editingId = contact ? contact.id : null;
    $("dialogTitle").textContent = contact ? "Edit Contact" : "Add Contact";
    $("f-name").value = contact ? contact.name : "";
    $("f-address").value = contact ? contact.address : "";
    $("f-email").value = contact ? contact.email : "";
    $("f-phone").value = contact ? contact.phone : "";
    dialog.showModal();
    $("f-name").focus();
  }

  $("addBtn").addEventListener("click", function () { openDialog(null); });
  $("cancel").addEventListener("click", function () { dialog.close(); });

  form.addEventListener("submit", function () {
    var data = {
      name: $("f-name").value.trim(),
      address: $("f-address").value.trim(),
      email: $("f-email").value.trim(),
      phone: $("f-phone").value.trim()
    };
    if (editingId) {
      contacts = contacts.map(function (c) {
        return c.id === editingId ? Object.assign({}, c, data) : c;
      });
    } else {
      contacts.push(Object.assign({ id: uid(), created: Date.now() }, data));
    }
    save();
    render();
  });

  rowsEl.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]");
    if (!btn) return;
    var id = btn.getAttribute("data-id");
    var contact = contacts.filter(function (c) { return c.id === id; })[0];
    if (!contact) return;
    if (btn.getAttribute("data-act") === "edit") {
      openDialog(contact);
    } else if (confirm("Delete " + contact.name + "?")) {
      contacts = contacts.filter(function (c) { return c.id !== id; });
      save();
      render();
    }
  });

  [searchEl, fieldEl, sortEl].forEach(function (el) {
    el.addEventListener("input", render);
  });

  render();
})();
