var PERSONER = [
  "Anja",
  "Bettina",
  "Ditte",
  "Michael",
  "Peter",
  "Sanne",
  "Frederik",
  "Dennis",
  "Janni",
  "Pernille"
];

var DAGE = [
  "Søndag",
  "Mandag",
  "Tirsdag",
  "Onsdag",
  "Torsdag",
  "Fredag",
  "Lørdag"
];

/* Fravær påvirker personale-billeder/status */
var FRAVAER = [
  "Arbejder hjemme",
  "Ferie",
  "Fri",
  "Syg"
];

/* Heldag vælger automatisk "Hele dagen" og skjuler tidsvalg */
var HELDAG_AKTIVITETER = [
  "Arbejder hjemme",
  "Ferie",
  "Fri",
  "Syg"
];

var PERSON_BILLEDER = {
  Anja: "billeder/anja.jpg",
  Bettina: "billeder/bettina.jpg",
  Ditte: "billeder/ditte.jpg",
  Michael: "billeder/michael.jpg",
  Peter: "billeder/peter.jpg",
  Sanne: "billeder/sanne.jpg",
  Frederik: "billeder/frederik.jpg",
  Dennis: "billeder/dennis.jpg",
  Janni: "billeder/janni.jpg",
  Pernille: "billeder/pernille.jpg"
};

var AKTIVITETS_INFO = {
  "Aktivitets café": { ikon: "☕", klasse: "cafe" },
  "Arbejder hjemme": { ikon: "🏠", klasse: "hjemme" },
  "Besøg": { ikon: "🤝", klasse: "besoeg" },
  "Faglig sparring": { ikon: "💬", klasse: "sparring" },
    "Ferie": { ikon: `<svg viewBox="0 0 100 100" style="width:1em;height:1em;vertical-align:middle;"><g stroke="#EBA51B" stroke-width="6" stroke-linecap="round"><path d="M50 5V17 M50 83V95 M5 50H17 M83 50H95 M18 18L27 27 M73 73L82 82 M18 82L27 73 M73 27L82 18"/></g><circle cx="50" cy="50" r="27" fill="#FFD34D" stroke="#EBA51B" stroke-width="2"/><path d="M26 40H74 M44 44Q50 40 56 44" stroke="#222" stroke-width="3" fill="none"/><rect x="28" y="39" width="19" height="15" rx="5" fill="#222"/><rect x="53" y="39" width="19" height="15" rx="5" fill="#222"/><path d="M40 60Q50 73 60 60" stroke="#8A501C" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M32 43H38 M57 43H63" stroke="#888" stroke-width="2" stroke-linecap="round"/></svg>`, klasse: "ferie" },
  "Friday Minds": { ikon: "🎉", klasse: "friday" },
  "Fri": { ikon: "☀️", klasse: "fri" },
  "Fællespause": { ikon: "☕", klasse: "pause" },
  "Fødselsdag": { ikon: "🇩🇰", klasse: "foedselsdag" },
  "Møde": { ikon: "👥", klasse: "moede" },
  "KREA": { ikon: "🎨", klasse: "krea" },
  "Møder senere": { ikon: "⏰", klasse: "senere" },
  "Praktisk værksted": { ikon: "🔨", klasse: "praktik" },
  "Praktiks værksted": { ikon: "🔨", klasse: "praktik" },
  "Rundvisning": { ikon: "👋", klasse: "rundvisning" },
  "Syg": { ikon: "🤒", klasse: "syg" },
  "Ude af huset": { ikon: "🚗", klasse: "ude" },
  "Undervisning": { ikon: "📚", klasse: "undervisning" },
  "Velkommen til": { ikon: "👋", klasse: "velkommen" }
};

var mobilVisning =
  new URLSearchParams(window.location.search).get("mobil") === "1";

var mobilDagOffset = 0;
var mobilTouchStartX = null;
var mobilTouchStartY = null;
var mobilSkifterDag = false;

var isRendering = false;
var renderQueued = false;
var dagScrollTimere = [];

var ugeOffset = 0;
var aktiviteterGlobal = [];
var simuleretDato = null;
var simuleretTid = null;
var klikPaaUr = 0;
var valgtGentagelse = "ingen";
var rValgtGentagelse = "ingen";
var redigerAktivitetId = null;
var redigerForekomstDato = new URLSearchParams(window.location.search).get("forekomstDato") || "";



/***** SMÅ HJÆLPEFUNKTIONER *****/

function hentAdminTokenFraBrowser() {
  // På mobil gemmes login i sessionStorage, mens desktop kan bruge localStorage.
  return sessionStorage.getItem("sm_admin_token") ||
         localStorage.getItem("sm_admin_token") ||
         "";
}

function fjernAdminTokenFraBrowser() {
  sessionStorage.removeItem("sm_admin_token");
  localStorage.removeItem("sm_admin_token");
}



function $(id) {
  return document.getElementById(id);
}

function val(id) {
  return $(id) ? $(id).value : "";
}

function setVal(id, value) {
  if ($(id)) {
    $(id).value = value || "";
  }
}

function checked(id) {
  return $(id) && $(id).checked;
}

function setChecked(id, value) {
  if ($(id)) {
    $(id).checked = !!value;
  }
}

function setText(id, text) {
  if ($(id)) {
    $(id).textContent = text;
  }
}

function setHtml(id, html) {
  if ($(id)) {
    $(id).innerHTML = html;
  }
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function nulstilTid(d) {
  d.setHours(0, 0, 0, 0);
  return d;
}

function erFravaer(aktivitet) {
  return FRAVAER.indexOf(aktivitet) > -1;
}

function erHeldagAktivitet(aktivitet) {
  return HELDAG_AKTIVITETER.indexOf(aktivitet) > -1;
}

function setDisabledMedOpacity(id, disabled) {
  var el = $(id);

  if (!el) return;

  el.disabled = !!disabled;
  el.style.opacity = disabled ? "0.45" : "1";
}


/***** PERSONALEBILLEDER *****/

function personImg(person) {
  return PERSON_BILLEDER[person] || "";
}


/***** START *****/

window.addEventListener("load", function() {
  if (mobilVisning) {
    document.body.classList.add("mobil-visning");
    opsaetMobilSwipe();
  }

  startUr();
  if ($("week")) {
    visUge();
    visPersonale();
    startSlideshow();
    hentVejr();
    hentOgVisAktiviteter();

    setInterval(hentOgVisAktiviteter, 300000);
    setInterval(hentVejr, 5 * 60 * 1000);
  }

  if ($("dato")) {
    fyldDatoer("dato");
    opdaterEfterAktivitet();
    visOpret();

    if (typeof AKTIVITET_ID !== "undefined" && AKTIVITET_ID) {
      indlaesAktivitetTilRedigering(AKTIVITET_ID);
    }
  }
});


/***** LOGIN *****/

function logInd() {
  if (val("adgangskode") === OPRET_KODE) {
    sessionStorage.setItem("sm_opret_login", "ok");
    visOpret();
  } else {
    setHtml("loginStatus", "Forkert kode");
  }
}

function visOpret() {
  if ($("loginBox")) {
    $("loginBox").style.display = "none";
  }

  if ($("opretForm")) {
    $("opretForm").style.display = "flex";
  }
}


/***** DATO / TID *****/

function fyldDatoer(selectId) {
  var select = $(selectId);
  if (!select) return;

  select.innerHTML = "";

  var iDag = new Date();

  for (var i = 0; i < 120; i++) {
    var d = new Date(iDag);
    d.setDate(iDag.getDate() + i);

    var opt = document.createElement("option");
    opt.value = formatDatoInput(d);
    opt.textContent = formatDatoVisning(d);

    select.appendChild(opt);
  }
}

function sikrDatoISelect(selectId, dato) {
  var select = $(selectId);
  if (!select || !dato) return;

  var findes = false;

  for (var i = 0; i < select.options.length; i++) {
    if (select.options[i].value === dato) {
      findes = true;
      break;
    }
  }

  if (!findes) {
    var d = lavDatoFraInput(dato);
    var opt = document.createElement("option");

    opt.value = dato;
    opt.textContent = formatDatoVisning(d);

    select.insertBefore(opt, select.firstChild);
  }

  select.value = dato;
}

function formatDatoInput(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function formatDatoVisning(d) {
  return DAGE[d.getDay()] + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
}

function formatKortDato(d) {
  return pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
}

function hentDagNavn(d) {
  return DAGE[d.getDay()];
}

function lavDatoFraInput(input) {
  var tekst = String(input || "");
  var dele = tekst.indexOf("-") > -1
    ? tekst.split("-")
    : tekst.split("/").reverse();

  return dele.length >= 3
    ? new Date(+dele[0], +dele[1] - 1, +dele[2])
    : new Date(tekst);
}

function hentAktuelDato() {
  return simuleretDato ? lavDatoFraInput(simuleretDato) : new Date();
}

function hentMandag() {
  var d = hentAktuelDato();
  var dag = d.getDay();

  d.setDate(d.getDate() + (dag === 0 ? -6 : 1 - dag) + ugeOffset * 7);

  return nulstilTid(d);
}

function hentUgeNummer(dato) {
  var d = new Date(Date.UTC(dato.getFullYear(), dato.getMonth(), dato.getDate()));
  var dayNum = d.getUTCDay() || 7;

  d.setUTCDate(d.getUTCDate() + 4 - dayNum);

  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));

  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function erSammeDato(a, b) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}


/***** AKTIVITET / NOTE *****/

function hentValgtAktivitet() {
  return (
    val("aktivitetInfo") ||
    val("aktivitetFravaer") ||
    val("aktivitetFast") ||
    val("aktivitet") ||
    ""
  );
}

function vaelgAktivitetFraGruppe(gruppe) {
  var valgt = "";

  if (gruppe === "info") {
    valgt = val("aktivitetInfo");
  }

  if (gruppe === "fravaer") {
    valgt = val("aktivitetFravaer");
  }

  if (gruppe === "fast") {
    valgt = val("aktivitetFast");
  }

  if (gruppe !== "info") {
    setVal("aktivitetInfo", "");
  }

  if (gruppe !== "fravaer") {
    setVal("aktivitetFravaer", "");
  }

  if (gruppe !== "fast") {
    setVal("aktivitetFast", "");
  }

  setVal("aktivitet", valgt);
  setVal("note", "");

  opdaterKategoriFarver();
  opdaterHeleDagenEfterAktivitet();
  opdaterEfterAktivitet();
}

function opdaterKategoriFarver() {
  ["aktivitetInfo", "aktivitetFravaer", "aktivitetFast"].forEach(function(id) {
    var el = $(id);

    if (!el) return;

    el.classList.remove("valgtKategori");

    if (el.value) {
      el.classList.add("valgtKategori");
    }
  });
}

function saetAktivitetIGruppe(aktivitet) {
  setVal("aktivitetFravaer", "");
  setVal("aktivitetFast", "");
  setVal("aktivitetInfo", "");
  setVal("aktivitet", aktivitet || "");

  if (!aktivitet) return;

  if (FRAVAER.indexOf(aktivitet) > -1) {
    setVal("aktivitetFravaer", aktivitet);
    return;
  }

  if (
    aktivitet === "Aktivitets café" ||
    aktivitet === "Friday Minds" ||
    aktivitet === "Fællespause" ||
    aktivitet === "KREA" ||
    aktivitet === "Praktisk værksted" ||
    aktivitet === "Undervisning"
  ) {
    setVal("aktivitetFast", aktivitet);
    return;
  }

  setVal("aktivitetInfo", aktivitet);
}

function opdaterEfterAktivitet() {
  setVal("aktivitet", hentValgtAktivitet());
  opdaterHeleDagenEfterAktivitet();

  var noteBox = $("noteBox");
  var aktivitet = hentValgtAktivitet();

  if (!noteBox) return;

  noteBox.style.display = skalViseNote(aktivitet) ? "block" : "none";
}

function skalViseNote(aktivitet) {
  return aktivitet === "Aktivitets café" ||
    aktivitet === "Friday Minds" ||
    aktivitet === "Fællespause" ||
    aktivitet === "KREA" ||
    aktivitet === "Praktisk værksted" ||
    aktivitet === "Undervisning" ||
    aktivitet === "Besøg" ||
    aktivitet === "Fødselsdag" ||
    aktivitet === "Møde" ||
    aktivitet === "Møder senere" ||
    aktivitet === "Rundvisning" ||
    aktivitet === "Ude af huset" ||
    aktivitet === "Velkommen til";
}


/***** GENTAGELSE / HELE DAGEN *****/

function sætGentagelse(prefix, type) {
  var dagligtId = prefix ? prefix + "Dagligt" : "gentagDagligt";
  var ugentligtId = prefix ? prefix + "Ugentligt" : "gentagUgentligt";

  var dagligt = $(dagligtId);
  var ugentligt = $(ugentligtId);

  if (!dagligt || !ugentligt) return "ingen";

  var valgt = "ingen";

  if (type === "dagligt" && dagligt.checked) {
    ugentligt.checked = false;
    valgt = "dagligt";
  }

  if (type === "ugentligt" && ugentligt.checked) {
    dagligt.checked = false;
    valgt = "ugentligt";
  }

  return valgt;
}

function vaelgGentagelse(type) {
  valgtGentagelse = sætGentagelse("", type);
}

function rVaelgGentagelse(type) {
  rValgtGentagelse = sætGentagelse("r", type);
}

function saetGentagelse(gentagelse) {
  valgtGentagelse = gentagelse || "ingen";

  setChecked("gentagDagligt", valgtGentagelse === "dagligt");
  setChecked("gentagUgentligt", valgtGentagelse === "ugentligt");
}

function feltId(prefix, navn) {
  if (prefix === "r") {
    return "r" + navn;
  }

  return navn.charAt(0).toLowerCase() + navn.slice(1);
}

function styrHeleDagen(prefix) {
  var heleDagenId = feltId(prefix, "HeleDagen");
  var tidspunktId = feltId(prefix, "Tidspunkt");
  var varighedId = feltId(prefix, "Varighed");

  var hele = checked(heleDagenId);

  setDisabledMedOpacity(tidspunktId, hele);
  setDisabledMedOpacity(varighedId, hele);
}

function toggleHeleDagen() {
  styrHeleDagen("");
}

function rToggleHeleDagen() {
  styrHeleDagen("r");
}

function opdaterHeleDagen(prefix, aktivitet) {
  var heleDagenId = feltId(prefix, "HeleDagen");

  if (erHeldagAktivitet(aktivitet)) {
    setChecked(heleDagenId, true);
  }

  styrHeleDagen(prefix);
}

function opdaterHeleDagenEfterAktivitet() {
  var aktivitet = hentValgtAktivitet();

  var heleDagen = $("heleDagen");

  if (!heleDagen) return;

  var skalVaereHeldag =
    val("aktivitetFravaer") !== "" ||
    aktivitet === "Fødselsdag";

  heleDagen.checked = skalVaereHeldag;
  heleDagen.disabled = skalVaereHeldag;

  setDisabledMedOpacity("tidspunkt", skalVaereHeldag);
  setDisabledMedOpacity("varighed", skalVaereHeldag);
}

function rOpdaterHeleDagen() {
  opdaterHeleDagen("r", val("rAktivitet"));
}


/***** OPRET / REDIGER *****/

function hentFormData(prefix) {
  var erRediger = prefix === "r";

  var datoId = erRediger ? "rDato" : "dato";
  var personId = erRediger ? "rPerson" : "person";
  var aktivitetId = erRediger ? "rAktivitet" : "aktivitet";
  var tidspunktId = erRediger ? "rTidspunkt" : "tidspunkt";
  var varighedId = erRediger ? "rVarighed" : "varighed";
  var heleDagenId = erRediger ? "rHeleDagen" : "heleDagen";
  var noteId = erRediger ? "rNote" : "note";

  var hele = checked(heleDagenId);

  return {
    dato: val(datoId),
    person: val(personId),
    aktivitet: erRediger ? val(aktivitetId) : hentValgtAktivitet(),
    tidspunkt: hele ? "08:00" : val(tidspunktId),
    varighed: hele ? "Hele dagen" : val(varighedId),
    note: skalViseNote(erRediger ? val(aktivitetId) : hentValgtAktivitet()) ? val(noteId) : ""
  };
}

function sendTilTavle() {
  var a = hentFormData("");

  if (!a.aktivitet) {
    setHtml("status", "Vælg en aktivitet først");
    return;
  }

  setHtml("status", "Gemmer...");

  var runner = google.script.run
    .withSuccessHandler(function() {
      setHtml("status", AKTIVITET_ID ? "Aktiviteten er opdateret" : "Aktiviteten er gemt");
    })
    .withFailureHandler(function(err) {
      setHtml("status", "Fejl: " + err.message);
    });

  if (typeof AKTIVITET_ID !== "undefined" && AKTIVITET_ID) {
    runner.opdaterAktivitet(
      AKTIVITET_ID,
      a.dato,
      a.person,
      a.aktivitet,
      a.tidspunkt,
      a.varighed,
      valgtGentagelse,
      a.note
    );
  } else {
    runner.gemAktivitet(
      a.dato,
      a.person,
      a.aktivitet,
      a.tidspunkt,
      a.varighed,
      valgtGentagelse,
      a.note
    );
  }
}

function indlaesAktivitetTilRedigering(id) {
  if ($("indlaeserOverlay")) {
    $("indlaeserOverlay").classList.add("vis");
  }

  google.script.run
    .withSuccessHandler(function(a) {
      if (!a) {
        if ($("indlaeserOverlay")) {
          $("indlaeserOverlay").classList.remove("vis");
        }

        return;
      }

      setText("opretTitel", "REDIGER AKTIVITET");

      var redigerDato = redigerForekomstDato || a.dato;
      sikrDatoISelect("dato", redigerDato);
      setVal("dato", redigerDato);
      setVal("person", a.person);

      saetAktivitetIGruppe(a.aktivitet);

      setVal("tidspunkt", a.tidspunkt);
      setChecked("heleDagen", a.varighed === "Hele dagen");

      if (a.varighed !== "Hele dagen") {
        setVal("varighed", a.varighed);
      }

      setVal("note", a.note || "");

      toggleHeleDagen();
      saetGentagelse(a.gentagelse || "ingen");
      opdaterEfterAktivitet();
      opdaterKategoriFarver();

      if ($("indlaeserOverlay")) {
        $("indlaeserOverlay").classList.remove("vis");
      }
    })
    .withFailureHandler(function(err) {
      if ($("indlaeserOverlay")) {
        $("indlaeserOverlay").classList.remove("vis");
      }

      setHtml("status", "Fejl: " + err.message);
    })
    .hentAktivitet(id);
}

function visRedigerFelter(vis) {
  var modal = $("redigerModal");
  if (!modal) return;

  var felter = modal.querySelectorAll("label, select, input, textarea, button");

  felter.forEach(function(el) {
    el.style.visibility = vis ? "visible" : "hidden";
  });

  if ($("redigerTitel")) {
    $("redigerTitel").style.visibility = "visible";
  }

  if ($("rStatus")) {
    $("rStatus").style.visibility = "visible";
  }
}

function redigerAktivitet(id) {
  if (!id) {
    alert("Fejl: Aktiviteten har ikke noget id.");
    return;
  }

  redigerAktivitetId = id;
  rValgtGentagelse = "ingen";

  setText("redigerTitel", "Indlæser aktivitet...");
  setText("rStatus", "");

  visRedigerFelter(false);
  fyldDatoer("rDato");

  if ($("redigerModal")) {
    $("redigerModal").classList.add("vis");
  }

  google.script.run
    .withSuccessHandler(function(a) {
      if (!a) {
        setText("rStatus", "Aktivitet ikke fundet");
        setText("redigerTitel", "Rediger aktivitet");
        visRedigerFelter(true);
        return;
      }

      sikrDatoISelect("rDato", a.dato);

      setVal("rDato", a.dato);
      setVal("rPerson", a.person);
      setVal("rAktivitet", a.aktivitet);
      setVal("rTidspunkt", a.tidspunkt);
      setChecked("rHeleDagen", a.varighed === "Hele dagen");

      if (a.varighed !== "Hele dagen") {
        setVal("rVarighed", a.varighed);
      } else {
        setVal("rVarighed", "1");
      }

      setVal("rNote", a.note || "");

      rValgtGentagelse = a.gentagelse || "ingen";

      setChecked("rDagligt", rValgtGentagelse === "dagligt");
      setChecked("rUgentligt", rValgtGentagelse === "ugentligt");

      rToggleHeleDagen();
      rOpdaterHeleDagen();

      setText("rStatus", "");
      setText("redigerTitel", "Rediger aktivitet");

      visRedigerFelter(true);
    })
    .withFailureHandler(function(err) {
      setText("rStatus", "Fejl: " + err.message);
      setText("redigerTitel", "Rediger aktivitet");
      visRedigerFelter(true);
    })
    .hentAktivitet(id);
}

function gemRedigering() {
  if (!redigerAktivitetId) return;

  var a = hentFormData("r");

  setText("rStatus", "Gemmer...");

  google.script.run
    .withSuccessHandler(function() {
      setText("rStatus", "Gemt!");

      setTimeout(function() {
        lukRedigerModal();
        hentOgVisAktiviteter();
      }, 800);
    })
    .withFailureHandler(function(err) {
      setText("rStatus", "Fejl: " + err.message);
    })
    .opdaterAktivitet(
      redigerAktivitetId,
      a.dato,
      a.person,
      a.aktivitet,
      a.tidspunkt,
      a.varighed,
      rValgtGentagelse,
      a.note
    );
}

function lukRedigerModal() {
  if ($("redigerModal")) {
    $("redigerModal").classList.remove("vis");
  }

  redigerAktivitetId = null;
}


/***** MOBIL – SWIPE MELLEM DAGE *****/

function opsaetMobilSwipe() {
  document.addEventListener("touchstart", function(event) {
    if (!mobilVisning || !event.touches || event.touches.length !== 1) return;

    mobilTouchStartX = event.touches[0].clientX;
    mobilTouchStartY = event.touches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", function(event) {
    if (
      !mobilVisning ||
      mobilTouchStartX === null ||
      mobilTouchStartY === null ||
      !event.changedTouches ||
      event.changedTouches.length !== 1
    ) return;

    var slutX = event.changedTouches[0].clientX;
    var slutY = event.changedTouches[0].clientY;
    var forskelX = slutX - mobilTouchStartX;
    var forskelY = slutY - mobilTouchStartY;

    mobilTouchStartX = null;
    mobilTouchStartY = null;

    if (Math.abs(forskelX) < 60 || Math.abs(forskelX) <= Math.abs(forskelY)) return;

    skiftMobilDag(forskelX < 0 ? 1 : -1);
  }, { passive: true });
}

function skiftMobilDag(retning) {
  if (!mobilVisning || mobilSkifterDag) return;

  var week = $("week");
  if (!week) return;

  mobilSkifterDag = true;
  week.classList.remove(
    "mobil-glid-ind-fra-venstre", "mobil-glid-ind-fra-hoejre",
    "mobil-glid-ud-venstre", "mobil-glid-ud-hoejre"
  );
  week.classList.add(retning > 0 ? "mobil-glid-ud-venstre" : "mobil-glid-ud-hoejre");

  setTimeout(function() {
    mobilDagOffset += retning;
    visUge();
    visPersonale();
    window.scrollTo({ top: 0, behavior: "auto" });

    week.classList.remove("mobil-glid-ud-venstre", "mobil-glid-ud-hoejre");
    week.classList.add(retning > 0 ? "mobil-glid-ind-fra-hoejre" : "mobil-glid-ind-fra-venstre");

    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        week.classList.remove("mobil-glid-ind-fra-hoejre", "mobil-glid-ind-fra-venstre");
      });
    });

    setTimeout(function() { mobilSkifterDag = false; }, 300);
  }, 180);
}

/***** TAVLE *****/

function hentOgVisAktiviteter() {
  if (isRendering) {
    renderQueued = true;
    return;
  }

  isRendering = true;

  function behandlData(data) {
    aktiviteterGlobal = Array.isArray(data) ? data : [];

    requestAnimationFrame(function() {
      visUge();
      visPersonale();
      opdaterSidstOpdateret();

      isRendering = false;

      if (renderQueued) {
        renderQueued = false;
        setTimeout(hentOgVisAktiviteter, 50);
      }

      document.body.classList.remove("loading");
    });
  }

  function visFejl(err) {
    isRendering = false;
    document.body.classList.remove("loading");

    setHtml(
      "week",
      "<div class='day'><h2>Fejl</h2><div class='noevent'>Kunne ikke hente aktiviteter<br>" +
      (err && err.message ? err.message : "") +
      "</div></div>"
    );
  }

  if (typeof google !== "undefined" && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(behandlData)
      .withFailureHandler(visFejl)
      .hentAktiviteter();

    return;
  }

  hentAktiviteterJsonp(behandlData, visFejl);
}

function hentAktiviteterJsonp(success, failure) {
  var callbackName = "smCallback_" + Date.now();

  var script = document.createElement("script");

  var url =
  "https://script.google.com/macros/s/AKfycbySJ7n3fUmVg4dtVDKxhfYsIhh8S5REFfCeoT9F1H8g5fY0PSGBEtx4Y95vF_8Htxrh/exec" +
    "?action=hentAktiviteter" +
    "&callback=" + callbackName;

  window[callbackName] = function(data) {
    try {
      success(data);
    } finally {
      delete window[callbackName];
      script.remove();
    }
  };

  script.onerror = function() {
    delete window[callbackName];
    script.remove();
    failure({ message: "Kunne ikke hente data via JSONP" });
  };

  script.src = url;
  document.body.appendChild(script);
}

function visUge() {
  var week = $("week");
  if (!week) return;

  week.innerHTML = "";

  var start;
  var antalDage;

  if (mobilVisning) {
    start = nulstilTid(new Date(hentAktuelDato()));
    start.setDate(start.getDate() + mobilDagOffset);
    antalDage = 1;
    setText("ugeTitel", "← Swipe for andre dage →");
  } else {
    start = hentMandag();
    antalDage = 5;
    setText("ugeTitel", "SPECIALMINDS INFOTAVLE - Uge " + hentUgeNummer(start));
  }

  for (var i = 0; i < antalDage; i++) {
    var dato = new Date(start);
    dato.setDate(start.getDate() + i);

    var day = document.createElement("div");

    day.className = "day" + (erSammeDato(dato, hentAktuelDato()) ? " current-day" : "");
    day.innerHTML = "<h2>" + hentDagNavn(dato) + "<br><span>" + formatKortDato(dato) + "</span></h2>";

    var dagens = aktiviteterGlobal
      .filter(function(a) {
  return aktivitetSkalVisesPaaDato(a, dato) && !erSkjultDennisFri(a);
})
      
      .sort(function(a, b) {

  function erFoedselsdag(x) {
    return String(x.aktivitet || x.type || x.kategori || "")
      .toLowerCase()
      .includes("fødselsdag");
  }

  var aErFoedselsdag = erFoedselsdag(a);
  var bErFoedselsdag = erFoedselsdag(b);

  if (aErFoedselsdag && !bErFoedselsdag) return -1;
  if (!aErFoedselsdag && bErFoedselsdag) return 1;

  var aErFravaer = erFravaer(a.aktivitet);
  var bErFravaer = erFravaer(b.aktivitet);

  if (aErFravaer && !bErFravaer) return 1;
  if (!aErFravaer && bErFravaer) return -1;

  return String(a.tidspunkt || "").localeCompare(String(b.tidspunkt || ""));
});
    
    /* Aktiviteterne ligger i deres egen beholder, så kun listen scroller. */
    var dagScroll = document.createElement("div");
    dagScroll.className = "day-scroll";

    if (!dagens.length) {
      var tom = document.createElement("div");
      tom.className = "noevent";
      tom.textContent = "Ingen aktiviteter";
      dagScroll.appendChild(tom);
    } else {
      dagens.forEach(function(a) {
        var eventData = Object.assign({}, a);
        eventData._visningsDato = formatDatoInput(dato);
        dagScroll.appendChild(lavEventElement(eventData));
      });
    }

    day.appendChild(dagScroll);
    week.appendChild(day);
  }

  visMiniNaesteUge();

  /* Start kun automatisk scroll, hvis indholdet faktisk er for højt. */
  requestAnimationFrame(function() {
    startAutomatiskDagScroll();
  });
}

function stopAutomatiskDagScroll() {
  dagScrollTimere.forEach(function(timer) {
    if (timer && typeof timer.stop === "function") {
      timer.stop();
    } else {
      clearTimeout(timer);
    }
  });

  dagScrollTimere = [];
}

function startAutomatiskDagScroll() {
  stopAutomatiskDagScroll();

  /* Både hovedtavlen og spejlet af næste uge bruger samme automatiske scroll.
     Hver dagskolonne scroller kun, hvis dens egne aktiviteter fylder for meget. */

  var felter = document.querySelectorAll("#week .day-scroll, #miniNaesteUge .day-scroll");

  felter.forEach(function(felt) {
    felt.scrollTop = 0;

    /* Ingen animation, hvis alle aktiviteter allerede kan ses. */
    if (felt.scrollHeight <= felt.clientHeight + 2) return;

    var topPause = 3000;
    var bundPause = 3000;
    var scrollVarighed = 7000;
    var animationId = null;
    var stoppet = false;

    function gemTimer(callback, ventetid) {
      var timer = setTimeout(function() {
        if (!stoppet) callback();
      }, ventetid);

      dagScrollTimere.push(timer);
    }

    function easeInOut(t) {
      return t < 0.5
        ? 2 * t * t
        : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function scrollTil(slutPosition, varighed, faerdig) {
      var startPosition = felt.scrollTop;
      var afstand = slutPosition - startPosition;
      var startTid = null;

      function animer(tidspunkt) {
        if (stoppet || !felt.isConnected) return;

        if (startTid === null) startTid = tidspunkt;

        var forloebetTid = tidspunkt - startTid;
        var fremgang = Math.min(forloebetTid / varighed, 1);
        var bloedFremgang = easeInOut(fremgang);

        felt.scrollTop = startPosition + afstand * bloedFremgang;

        if (fremgang < 1) {
          animationId = requestAnimationFrame(animer);
        } else {
          felt.scrollTop = slutPosition;
          animationId = null;
          if (typeof faerdig === "function") faerdig();
        }
      }

      animationId = requestAnimationFrame(animer);
    }

    function scrollNed() {
      var maksScroll = felt.scrollHeight - felt.clientHeight;
      if (stoppet || !felt.isConnected || maksScroll <= 2) return;

      scrollTil(maksScroll, scrollVarighed, function() {
        gemTimer(scrollOp, bundPause);
      });
    }

    function scrollOp() {
      if (stoppet || !felt.isConnected) return;

      scrollTil(0, scrollVarighed, function() {
        gemTimer(scrollNed, topPause);
      });
    }

    dagScrollTimere.push({
      stop: function() {
        stoppet = true;
        if (animationId !== null) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      }
    });

    gemTimer(scrollNed, topPause);
  });
}

function lavEventElement(a) {
  var info = AKTIVITETS_INFO[a.aktivitet] || {
    ikon: " ",
    klasse: "standard"
  };

  var fravaer = erFravaer(a.aktivitet);
  var erFoedselsdag = erFoedselsdagsAktivitet(a.aktivitet);

  var div = document.createElement("div");

  div.className =
    "event " +
    info.klasse +
    (fravaer ? " event-fravaer" : "") +
    (erFoedselsdag ? " event-foedselsdag" : "");

  var titel = escapeHtml(lavEventTitel(a, fravaer));
  var tid = escapeHtml(lavEventTid(a, fravaer));
  var person = escapeHtml(a.person || "");
  var person2 = escapeHtml(a.person2 || "");
  var id = escapeHtml(a.id || "");

  var venstreIkon = erFoedselsdag ? "🇩🇰" : (info.ikon || " ");

  var hoejreIndhold;

if (erFoedselsdag) {
  hoejreIndhold = "<div class='event-person-photo event-neutral-person'>👤</div>";
} else if (!a.person || a.person === "Ingen") {
  hoejreIndhold = "";
 } else if (a.person2) {
  hoejreIndhold =
    "<div class='event-person-photos event-person-photos-two'>" +
      "<div class='event-person-photo'><img src='" + personImg(a.person) + "'></div>" +
      "<div class='event-person-photo event-person-photo-second'><img src='" + personImg(a.person2) + "'></div>" +
    "</div>" +
    "<div class='event-person-label event-person-label-two'>" + person + " og " + person2 + "</div>";
} else {
  hoejreIndhold =
    "<div class='event-person-photo'><img src='" + personImg(a.person) + "'></div>" +
    "<div class='event-person-label'>" + person + "</div>";
}

  div.innerHTML =
  "<div class='event-person-box'>" +
    hoejreIndhold +
  "</div>" +
  "<div class='event-main-content'>" +
    "<div class='event-title'><span class='event-title-name'>" + titel + (tid ? ":" : "") + "</span>" + (tid ? "<span class='event-title-time'>" + tid + "</span>" : "") + "</div>" +
    lavEventNote(a) +
  "</div>" +
  "<div class='event-activity-icon'>" + venstreIkon + "</div>" +
    
 "<div class='event-actions'>" +
  "<button class='delete-btn' onclick=\"event.stopPropagation(); sletAktivitetFraTavle('" + id + "', this)\">Slet</button>" +
  "<button class='edit-btn' onclick=\"event.stopPropagation(); aabnRedigerSide('" + id + "', '" + escapeHtml(a._visningsDato || a.dato || "") + "')\">Ret</button>" +
"</div>";

  div.addEventListener("click", function() {
    div.classList.toggle("vis-menu");
  });

  return div;
}

function erFoedselsdagsAktivitet(aktivitet) {
  return aktivitet === "Fødselsdag" || aktivitet === "🎂 Fødselsdag";
}

function lavEventTitel(a, fravaer) {
  if (erFoedselsdagsAktivitet(a.aktivitet)) {
    return "Fødselsdag";
  }

  return a.aktivitet || "";
}

function lavEventTid(a, fravaer) {
  return lavTidstekst(a);
}

function lavEventPerson(a, fravaer) {
  return "";
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function lavEventNote(a) {
  var note = a.note || "";
  var gentagelse = String(a.gentagelse || "ingen").toLowerCase();
  var erGentaget = gentagelse === "dagligt" ||
                   gentagelse === "ugentligt" ||
                   gentagelse === "14dage";

  // Grundaktivitetens note gælder kun startdatoen.
  // En særskilt forekomst (parentId) viser altid sin egen note.
  if (erGentaget && !a.parentId && a._visningsDato &&
      String(a._visningsDato) !== String(a.dato)) {
    note = "";
  }

  return note
    ? "<div class='event-note'>" + escapeHtml(note) + "</div>"
    : "";
}


/***** PERSONALE *****/

// Skjul kun Dennis' egne fridage; fælles registreringer bevares på dagsplanen.
function erSkjultDennisFri(a) {
  return a.aktivitet === "Fri" &&
    String(a.person || "").trim().toLowerCase() === "dennis" &&
    (!a.person2 || a.person2 === "Ingen");
}

function aabnDennisFriMenu(forskydning) {
  forskydning = typeof forskydning === "number" ? forskydning : 0;
  var eksisterende = $("dennisFriMenu");
  if (eksisterende) eksisterende.remove();
  var dialog = document.createElement("dialog");
  dialog.id = "dennisFriMenu";
  dialog.style.cssText = "width:min(440px,90vw);max-height:80vh;overflow:auto;border:1px solid #ccc;border-radius:14px;padding:20px;background:white;color:#222;box-shadow:0 8px 35px #0005;";
  var titel = document.createElement("h2");
  titel.textContent = "Dennis – fridage";
  dialog.appendChild(titel);
  var start = nulstilTid(new Date(hentAktuelDato()));
  if (mobilVisning) start.setDate(start.getDate() + mobilDagOffset);
  else start = hentMandag();
  start.setDate(start.getDate() + forskydning);
  var antal = 14;
  var fundet = false;
  function knap(tekst, farve, handling) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = tekst;
    b.style.cssText = "padding:9px 14px;border:0;border-radius:7px;color:white;cursor:pointer;background:" + farve;
    b.addEventListener("click", handling);
    return b;
  }
  var nav = document.createElement("div");
  nav.style.cssText = "display:flex;gap:8px;justify-content:space-between;";
  nav.appendChild(knap("← 14 dage", "#555", function() { dialog.close(); aabnDennisFriMenu(forskydning - 14); }));
  nav.appendChild(knap("14 dage →", "#555", function() { dialog.close(); aabnDennisFriMenu(forskydning + 14); }));
  dialog.appendChild(nav);
  for (var i = 0; i < antal; i++) {
    var dato = new Date(start);
    dato.setDate(start.getDate() + i);
    aktiviteterGlobal.filter(function(a) {
      return erSkjultDennisFri(a) && aktivitetSkalVisesPaaDato(a, dato);
    }).forEach(function(a) {
      fundet = true;
      var datoTekst = formatDatoInput(dato);
      var linje = document.createElement("div");
      linje.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #ddd;";
      var navn = document.createElement("span");
      navn.style.flex = "1";
      navn.textContent = formatDatoVisning(dato);
      linje.appendChild(navn);
      linje.appendChild(knap("Ret", "#0069a6", function(e) {
        aabnRedigerSide(a.id, datoTekst, e.currentTarget);
      }));
      linje.appendChild(knap("Slet", "#c62828", function(e) {
        var g = String(a.gentagelse || "ingen").toLowerCase();
        var gentaget = !!a.parentId || ["dagligt", "ugentligt", "14dage"].indexOf(g) !== -1;
        var valg = document.createElement("div");
        valg.style.cssText = "display:grid;gap:8px;width:100%;padding:8px 0;";
        if (linje.querySelector(".dennis-slettevalg")) return;
        valg.className = "dennis-slettevalg";
        function handling(tekst, action, id) {
          valg.appendChild(knap(tekst, "#c62828", function() {
            if (!confirm(tekst + "?")) return;
            dialog.querySelectorAll("button").forEach(function(b) { b.disabled = true; });
            var callback = "smDennisSlet_" + Date.now();
            var script = document.createElement("script");
            function afslut(fejl) {
              delete window[callback]; script.remove();
              if (fejl) {
                alert(fejl);
                dialog.querySelectorAll("button").forEach(function(b) { b.disabled = false; });
              } else {
                dialog.close(); hentOgVisAktiviteter();
              }
            }
            window[callback] = function(data) {
              afslut(data === true || (data && data.ok === true) ? "" : (data && data.message || "Kunne ikke slette aktiviteten."));
            };
            script.onerror = function() { afslut("Kunne ikke kontakte Apps Script."); };
            script.src = "https://script.google.com/macros/s/AKfycbySJ7n3fUmVg4dtVDKxhfYsIhh8S5REFfCeoT9F1H8g5fY0PSGBEtx4Y95vF_8Htxrh/exec" +
              "?action=" + action + "&id=" + encodeURIComponent(id) + "&dato=" + encodeURIComponent(datoTekst) + "&token=" + encodeURIComponent(hentAdminTokenFraBrowser()) + "&callback=" + callback;
            document.body.appendChild(script);
          }));
        }
        handling("Slet kun " + datoTekst, gentaget ? "sletForekomst" : "sletAktivitet", a.id);
        if (gentaget) {
          handling("Slet denne og fremtidige fridage", "stopGentagelseFra", a.id);
          handling("Slet hele gentagelsen", "sletHeleGentagelsen", a.parentId || a.id);
        }
        valg.appendChild(knap("Annuller", "#555", function() { valg.remove(); }));
        linje.appendChild(valg);
      }));
      dialog.appendChild(linje);
    });
  }
  if (!fundet) {
    var tom = document.createElement("p");
    tom.textContent = "Ingen registrerede fridage i de viste 14 dage.";
    dialog.appendChild(tom);
  }
  var luk = knap("Luk", "#555", function() { dialog.close(); });
  luk.style.marginTop = "16px";
  dialog.appendChild(luk);
  dialog.addEventListener("close", function() { dialog.remove(); });
  document.body.appendChild(dialog);
  dialog.showModal();
}

function visPersonale() {
  var staff = $("staff");
  if (!staff) return;

  staff.innerHTML = "";

  var valgtDato = hentAktuelDato();

  var raekke1 = PERSONER.slice(0, 5);
  var raekke2 = PERSONER.slice(5);

  function lavPersonElement(person) {
    var aktuelle = aktiviteterGlobal.filter(function(a) {
      var personLower = person.toLowerCase();
      var erDeltager =
        String(a.person || "").toLowerCase() === personLower ||
        String(a.person2 || "").toLowerCase() === personLower;
      return erDeltager && aktivitetSkalVisesPaaDato(a, valgtDato);
    });

    var fravaer = aktuelle.find(function(a) {
      return erFravaer(a.aktivitet);
    });

    var aktivStatus = aktuelle.find(function(a) {
      return statusSkalVisesNu(a);
    });

    var label = "";
    var statusFarve = "green";

    /* Heldagsfravær / røde statustyper */
    if (fravaer) {
      label = fravaer.aktivitet;

      if (label === "Arbejder hjemme") {
        label = "Arb. hjem";
      }

      if (label === "Ude af huset") {
        label = "Ude";
      }

      statusFarve = "red";

      /* Særlige fraværsregler – rød ring uden tekst */
if (
  (person === "Sanne" && fravaer.aktivitet === "Syg") ||
  (person === "Dennis" && fravaer.aktivitet === "Fri")
) {
  label = "";
}
    } else if (aktivStatus) {
      label = aktivStatus.aktivitet;

      /* Optaget i huset = gul i selve tidsrummet */
      if (label === "Møde" || label === "Faglig sparring") {
        label = "Møde";
        statusFarve = "yellow";
      }
      /* Disse statustyper skal være røde i selve tidsrummet */
      else if (label === "Møder senere" || label === "Ude af huset") {
        if (label === "Ude af huset") {
          label = "Ude";
        }
        statusFarve = "red";
      }
      else {
        statusFarve = "green";
      }
    }

    var div = document.createElement("div");

    div.className =
      "person person-" + statusFarve +
      (label ? " away" : "");

    div.innerHTML =
      "<div class='person-name'>" + escapeHtml(person) + "</div>" +
      "<div class='person-img-wrap'>" +
        "<img src='" + personImg(person) + "'>" +
        "<div class='away-label'>" + escapeHtml(label) + "</div>" +
      "</div>";

    if (person === "Dennis") {
      var billede = div.querySelector(".person-img-wrap");
      billede.style.cursor = "pointer";
      billede.setAttribute("role", "button");
      billede.setAttribute("tabindex", "0");
      billede.setAttribute("aria-label", "Administrer Dennis' fridage");
      billede.title = "Ret eller slet Dennis' fridage";
      billede.addEventListener("click", aabnDennisFriMenu);
      billede.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          aabnDennisFriMenu();
        }
      });
    }
    return div;
  }

  var raekke1Div = document.createElement("div");
  raekke1Div.className = "staff-row staff-row-top";

  var raekke2Div = document.createElement("div");
  raekke2Div.className = "staff-row staff-row-bottom";

  raekke1.forEach(function(person) {
    raekke1Div.appendChild(lavPersonElement(person));
  });

  raekke2.forEach(function(person) {
    raekke2Div.appendChild(lavPersonElement(person));
  });

  staff.appendChild(raekke1Div);
  staff.appendChild(raekke2Div);
}

function statusSkalVisesNu(a) {
  if (!a || !a.aktivitet) return false;

  if (
    a.aktivitet === "Møde" ||
    a.aktivitet === "Faglig sparring" ||
    a.aktivitet === "Ude af huset"
  ) {
    return tidspunktErNu(a);
  }

  if (a.aktivitet === "Møder senere") {
    return foerStartTidspunkt(a);
  }

  return false;
}

function tidspunktErNu(a) {
  if (!a.tidspunkt || a.varighed === "Hele dagen") return false;

  var nuMin = hentAktuelTidIMinutter();
  var startMin = tidTilMinutter(a.tidspunkt);
  var slutMin = startMin + Number(a.varighed) * 60;

  return nuMin >= startMin && nuMin < slutMin;
}

function foerStartTidspunkt(a) {
  if (!a.tidspunkt) return false;

  var nuMin = hentAktuelTidIMinutter();
  var startMin = tidTilMinutter(a.tidspunkt);

  return nuMin < startMin;
}

function hentAktuelTidIMinutter() {
  if (simuleretTid) {
    return tidTilMinutter(simuleretTid);
  }

  var nu = new Date();

  return nu.getHours() * 60 + nu.getMinutes();
}

function tidTilMinutter(tid) {
  var dele = String(tid || "00:00").replace(".", ":").split(":");

  return Number(dele[0]) * 60 + Number(dele[1] || 0);
}

function aktivitetPasserTilDato(a, dato) {
  if (!a || !a.dato) return false;

  var start = nulstilTid(lavDatoFraInput(a.dato));
  var test = nulstilTid(new Date(dato));

  if (isNaN(start.getTime()) || isNaN(test.getTime())) return false;

  var testDato = formatDatoInput(test);
  var gentagTil = String(a.gentagTil || "").trim();

  // Respekter en eventuel slutdato på gentagelsen.
  if (gentagTil && testDato > gentagTil) {
    return false;
  }

  // Respekter datoer der er slettet/udeladt fra en gentagelse.
  var udeladteDatoer = String(a.udeladDatoer || "")
    .split(",")
    .map(function(v) { return v.trim(); })
    .filter(Boolean);

  if (udeladteDatoer.indexOf(testDato) > -1) {
    return false;
  }

  var gentagelse = String(a.gentagelse || "ingen").toLowerCase();

  if (gentagelse === "dagligt") {
    return start <= test;
  }

  if (gentagelse === "ugentligt") {
    return start <= test && start.getDay() === test.getDay();
  }

  if (gentagelse === "14dage") {
    if (start > test || start.getDay() !== test.getDay()) return false;

    var forskelDage = Math.round((test.getTime() - start.getTime()) / 86400000);
    return forskelDage % 14 === 0;
  }

  return start.getTime() === test.getTime();
}

function aktivitetSkalVisesPaaDato(a, dato) {
  if (!aktivitetPasserTilDato(a, dato)) return false;

  // En særskilt/redigeret forekomst (Parent ID) erstatter grundaktiviteten
  // på netop den dato. Dermed vises den oprindelige gentagelse ikke også.
  if (!a.parentId && a.id) {
    var datoTekst = formatDatoInput(nulstilTid(new Date(dato)));

    var harSaerforekomst = aktiviteterGlobal.some(function(o) {
      if (!o || !o.parentId || !o.dato) return false;

      return String(o.parentId) === String(a.id) &&
        String(o.dato) === datoTekst;
    });

    if (harSaerforekomst) {
      return false;
    }
  }

  return true;
}

function skiftUge(retning) {
  ugeOffset += retning;

  visUge();
  visPersonale();
}

function sletAktivitetFraTavle(id, knap) {
  if (!id) {
    alert("Mangler ID på aktiviteten.");
    return;
  }

  if (!confirm("Vil du slette aktiviteten?")) return;

  var eventKort = knap && knap.closest ? knap.closest(".event") : null;

  if (eventKort) {
    eventKort.classList.add("afventer-sletning");

    var gammelOverlay = eventKort.querySelector(".afventer-sletning-overlay");
    if (gammelOverlay) gammelOverlay.remove();

    var overlay = document.createElement("div");
    overlay.className = "afventer-sletning-overlay";
    overlay.innerHTML =
      "<span class='afventer-sletning-spinner' aria-hidden='true'></span>" +
      "<span>Aktiviteten slettes...</span>";

    eventKort.appendChild(overlay);
  }

  function fjernSletteAnimation() {
    if (!eventKort) return;
    eventKort.classList.remove("afventer-sletning");
    var overlay = eventKort.querySelector(".afventer-sletning-overlay");
    if (overlay) overlay.remove();
  }

  var callbackName = "smSletCallback_" + Date.now();
  var script = document.createElement("script");

  var url =
    "https://script.google.com/macros/s/AKfycbySJ7n3fUmVg4dtVDKxhfYsIhh8S5REFfCeoT9F1H8g5fY0PSGBEtx4Y95vF_8Htxrh/exec" +
    "?action=sletAktivitet" +
    "&id=" + encodeURIComponent(id) +
    "&token=" + encodeURIComponent(hentAdminTokenFraBrowser()) +
    "&callback=" + callbackName;

  window[callbackName] = function(data) {
    try {
      if (data && data.ok === false) {
        fjernSletteAnimation();

        if (String(data.message || "").includes("Login er udløbet")) {
          fjernAdminTokenFraBrowser();
        }

        alert(data.message || "Kunne ikke slette aktiviteten.");
        return;
      }

      // Lad animationen stå, indtil tavlen bliver hentet igen.
      var dennisMenu = $("dennisFriMenu");
      if (dennisMenu && knap && dennisMenu.contains(knap)) dennisMenu.close();
      hentOgVisAktiviteter();
    } finally {
      delete window[callbackName];
      script.remove();
    }
  };

  script.onerror = function() {
    fjernSletteAnimation();
    alert("Kunne ikke kontakte Apps Script.");
    delete window[callbackName];
    script.remove();
  };

  script.src = url;
  document.body.appendChild(script);
}


/***** UR / SIMULERET TID *****/

function startUr() {
  opdaterUr();
  setInterval(opdaterUr, 1000);
}

function opdaterUr() {
  var tidEl = $("urTid");
  var ur = $("ur");

  if (!tidEl || !ur) return;

  var nu = new Date();

  setText("aktuelDato", lavDatoTekst(nu));

  if (simuleretTid) {
    tidEl.textContent = simuleretTid + " SIM";
    ur.classList.add("simuleret");

    var dele = simuleretTid.split(":");
    nu.setHours(Number(dele[0]), Number(dele[1] || 0), 0, 0);
  } else {
    ur.classList.remove("simuleret");
    tidEl.textContent = "kl. " + pad(nu.getHours()) + "." + pad(nu.getMinutes());
  }

  var timer = nu.getHours() % 12;
  var minutter = nu.getMinutes();

  var timeGrad = (timer * 30) + (minutter * 0.5);
  var minutGrad = minutter * 6;

  var t = $("timeViser");
  var m = $("minutViser");

  if (t) {
    t.style.transform = "rotate(" + timeGrad + "deg)";
  }

  if (m) {
    m.style.transform = "rotate(" + minutGrad + "deg)";
  }
}

function lavDatoTekst(dato) {
  var maaneder = [
    "januar",
    "februar",
    "marts",
    "april",
    "maj",
    "juni",
    "juli",
    "august",
    "september",
    "oktober",
    "november",
    "december"
  ];

  return DAGE[dato.getDay()] +
    " d. " +
    dato.getDate() +
    ". " +
    maaneder[dato.getMonth()];
}

function trykPåUr() {
  klikPaaUr++;

  if (klikPaaUr >= 3) {
    klikPaaUr = 0;
    aabnSimModal();
  }

  setTimeout(function() {
    klikPaaUr = 0;
  }, 1200);
}

function aabnSimModal() {
  if (!$("simModal")) return;

  setVal("simDato", simuleretDato || formatDatoInput(new Date()));
  setVal("simTid", simuleretTid || "10:00");

  $("simModal").classList.add("vis");
}

function lukSimModal() {
  if ($("simModal")) {
    $("simModal").classList.remove("vis");
  }
}

function aktiverSimTid() {
  simuleretDato = val("simDato");
  simuleretTid = val("simTid");

  setText("simStatus", "Simuleret tid er aktiv");

  opdaterUr();
  visUge();
  visPersonale();
}

function deaktiverSimTid() {
  simuleretDato = null;
  simuleretTid = null;

  setText("simStatus", "Normal tid er aktiv");

  opdaterUr();
  visUge();
  visPersonale();
}

function opdaterSidstOpdateret() {
  var nu = new Date();

  setText(
    "sidstOpdateret",
    "Infotavlen er sidst opdateret " +
    pad(nu.getHours()) +
    ":" +
    pad(nu.getMinutes())
  );
}


/***** TIDSTEKST *****/

function lavTidstekst(a) {
  if (!a.tidspunkt) return "";
  if (a.varighed === "Hele dagen") return "";

  var start = String(a.tidspunkt).replace(".", ":");
  var slut = beregnSlutTid(start, a.varighed);

  return slut ? start + " - " + slut : start;
}

function beregnSlutTid(startTid, varighed) {
  var dele = String(startTid || "").split(":");

  if (dele.length < 2 || !varighed) return "";

  var ekstraMinutter = Number(varighed) * 60;

  if (isNaN(ekstraMinutter)) return "";

  var d = new Date();

  d.setHours(
    parseInt(dele[0], 10),
    parseInt(dele[1], 10) + ekstraMinutter,
    0,
    0
  );

  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}


/***** LINKS / REDIGERING *****/

function gaaTilTavle() {
  var url = new URL(window.location.href);

  url.searchParams.delete("side");
  url.searchParams.delete("id");

  window.open(url.toString(), "_blank");
}

function aabnRedigerSide(id, visningsDato, knap) {
  if (!id) {
    alert("Mangler ID på aktiviteten.");
    return;
  }

  // Giv øjeblikkelig feedback, mens en evt. særforekomst oprettes/hentes.
  var trykketRetKnap = knap || null;
  try {
    if (!trykketRetKnap) trykketRetKnap = event && event.currentTarget ? event.currentTarget : null;
  } catch (e) {}

  if (trykketRetKnap) {
    trykketRetKnap.disabled = true;
    trykketRetKnap.dataset.originalText = trykketRetKnap.textContent;
    trykketRetKnap.textContent = "Åbner…";
    trykketRetKnap.classList.add("loading");
  }

  function nulstilRetKnap() {
    if (!trykketRetKnap) return;
    trykketRetKnap.disabled = false;
    trykketRetKnap.textContent = trykketRetKnap.dataset.originalText || "Ret";
    trykketRetKnap.classList.remove("loading");
  }

  var aktivitet = aktiviteterGlobal.find(function(a) {
    return String(a.id) === String(id);
  });

  function gaaTilRedigering(redigerId) {
    window.location.href = "opret.html?id=" + encodeURIComponent(redigerId);
  }

  if (!aktivitet || aktivitet.parentId) {
    gaaTilRedigering(id);
    return;
  }

  var g = String(aktivitet.gentagelse || "ingen").toLowerCase();
  var erGentaget = g === "dagligt" || g === "ugentligt" || g === "14dage";
  var erSenereForekomst =
    erGentaget &&
    visningsDato &&
    String(visningsDato) !== String(aktivitet.dato);

  // Første forekomst eller almindelig aktivitet redigeres som før.
  if (!erSenereForekomst) {
    gaaTilRedigering(id);
    return;
  }

  function aabnSaerforekomst(forekomstId) {
    if (!forekomstId) {
      nulstilRetKnap();
      alert("Kunne ikke oprette den valgte forekomst til redigering.");
      return;
    }
    gaaTilRedigering(forekomstId);
  }

  function visRedigerFejl(err) {
    nulstilRetKnap();
    alert(
      "Kunne ikke åbne forekomsten: " +
      (err && err.message ? err.message : String(err || "Ukendt fejl"))
    );
  }

  // Hvis tavlen kører inde i Apps Script, brug google.script.run.
  if (typeof google !== "undefined" && google.script && google.script.run) {
    google.script.run
      .withSuccessHandler(aabnSaerforekomst)
      .withFailureHandler(visRedigerFejl)
      .hentEllerOpretForekomst(id, visningsDato);
    return;
  }

  // GitHub/almindelig webside: brug samme JSONP-princip som resten af tavlen.
  var callbackName = "smForekomstCallback_" + Date.now();
  var jsonpScript = document.createElement("script");

  window[callbackName] = function(data) {
    try {
      if (!data || data.ok === false || !data.id) {
        visRedigerFejl({
          message: data && data.message
            ? data.message
            : "Apps Script returnerede ikke et forekomst-ID."
        });
        return;
      }
      aabnSaerforekomst(data.id);
    } finally {
      delete window[callbackName];
      jsonpScript.remove();
    }
  };

  jsonpScript.onerror = function() {
    delete window[callbackName];
    jsonpScript.remove();
    visRedigerFejl({ message: "Kunne ikke kontakte Apps Script." });
  };

  jsonpScript.src =
    "https://script.google.com/macros/s/AKfycbySJ7n3fUmVg4dtVDKxhfYsIhh8S5REFfCeoT9F1H8g5fY0PSGBEtx4Y95vF_8Htxrh/exec" +
    "?action=hentEllerOpretForekomst" +
    "&parentId=" + encodeURIComponent(id) +
    "&dato=" + encodeURIComponent(visningsDato) +
    "&token=" + encodeURIComponent(hentAdminTokenFraBrowser()) +
    "&callback=" + encodeURIComponent(callbackName);

  jsonpScript.src = jsonpScript.src;
  document.body.appendChild(jsonpScript);
}


/***** SLIDESHOW – kæledyr, navne og tilfældig rækkefølge *****/

var slideshowIndex = 0;
var slideshowBilleder = [];
var slideshowTimer = null;
var SLIDESHOW_API =
  "https://api.github.com/repos/nduru88-wq/S.M.Infoavle-Aalborg/contents/slideshow";

// Fast, varieret rækkefølge: samme filsamling giver altid samme placering.
// Ejerens navn er første del af filnavnet, før første understregning.
function slideshowEjer(filnavn) {
  var ejer = String(filnavn || "").split("/").pop().split("_")[0].toLowerCase();
  if (/^(anonym|anonymus|anonymous|anonomuus|anonymou?s)$/.test(ejer)) {
    // Anonyme billeder er ikke nødvendigvis fra samme ejer.
    return "anonym:" + filnavn;
  }
  return ejer;
}

function slideshowHash(tekst) {
  var h = 2166136261;
  for (var i = 0; i < tekst.length; i++) {
    h = Math.imul(h ^ tekst.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function blandSlideshow(liste) {
  var grupper = {};
  liste.forEach(function(billede) {
    var ejer = billede.ejer;
    if (!grupper[ejer]) grupper[ejer] = [];
    grupper[ejer].push(billede);
  });
  var ejere = Object.keys(grupper);
  ejere.forEach(function(ejer) {
    grupper[ejer].sort(function(a, b) {
      return slideshowHash(a.filnavn + "|SpecialMinds") - slideshowHash(b.filnavn + "|SpecialMinds") ||
        a.filnavn.localeCompare(b.filnavn);
    });
  });
  var resultat = [];
  var sidsteEjer = "";
  while (resultat.length < liste.length) {
    var mulige = ejere.filter(function(ejer) {
      return grupper[ejer].length && ejer !== sidsteEjer;
    });
    if (!mulige.length) {
      mulige = ejere.filter(function(ejer) { return grupper[ejer].length; });
    }
    // Vælg den ejer, der har flest billeder tilbage, så store grupper
    // fordeles jævnt. Hash afgør ligestilling på en stabil, blandet måde.
    mulige.sort(function(a, b) {
      return grupper[b].length - grupper[a].length ||
        slideshowHash(a + "|ejer") - slideshowHash(b + "|ejer") ||
        a.localeCompare(b);
    });
    var valgt = mulige[0];
    resultat.push(grupper[valgt].shift());
    sidsteEjer = valgt;
  }
  // Reducer også gentagelse ved overgangen fra sidste til første billede.
  if (resultat.length > 2 && resultat[0].ejer === resultat[resultat.length - 1].ejer) {
    for (var i = 1; i < resultat.length - 1; i++) {
      var foer = resultat[i - 1].ejer;
      var efter = resultat[i + 1].ejer;
      if (resultat[i].ejer !== resultat[resultat.length - 1].ejer &&
          resultat[0].ejer !== foer && resultat[0].ejer !== efter &&
          resultat[i].ejer !== resultat[1].ejer) {
        var midlertidig = resultat[0];
        resultat[0] = resultat[i];
        resultat[i] = midlertidig;
        break;
      }
    }
  }
  return resultat;
}

function slideshowNavn(filnavn) {
  var navn = String(filnavn || "").replace(/\.[^.]+$/, "");
  var dele = navn.split("_").filter(Boolean);
  if (dele.some(function(del) { return /^(anonym|anonymus|anonymous|anonomuus|anonymou?s)$/i.test(del); })) {
    return "Anonym";
  }
  // Sidste tal er billednummer, ikke en del af kæledyrets navn.
  if (dele.length > 1 && /^\d+$/.test(dele[dele.length - 1])) dele.pop();
  return dele.join(" - ") || "";
}

function opretSlideshowNavnefelt(wrapId, feltId) {
  var wrap = $(wrapId);
  if (!wrap) return null;
  var felt = $(feltId);
  if (!felt) {
    felt = document.createElement("div");
    felt.id = feltId;
    felt.className = "kaeledyr-navn";
    wrap.appendChild(felt);
  }
  return felt;
}

function startSlideshow() {
  opretSlideshowNavnefelt("pcSlideshow", "slideshowKaeleNavn");
  opretSlideshowNavnefelt("mobilSlideshowOverlay", "mobilSlideshowKaeleNavn");
  hentSlideshowBillederFraGithub();
  setInterval(hentSlideshowBillederFraGithub, 30 * 60 * 1000);
}

function hentSlideshowBillederFraGithub() {
  fetch(SLIDESHOW_API + "?t=" + Date.now(), { cache: "no-store" })
    .then(function(response) {
      if (!response.ok) throw new Error("GitHub svarede med status " + response.status);
      return response.json();
    })
    .then(function(files) {
      if (!Array.isArray(files)) return;
      var nye = files
        .filter(function(file) {
          return file.type === "file" && /\.(png|jpg|jpeg|webp|gif)$/i.test(file.name);
        })
        .map(function(file) {
          return { url: file.download_url, filnavn: file.name, ejer: slideshowEjer(file.name), navn: slideshowNavn(file.name) };
        });
      if (!nye.length) return;
      // Genindlæsning hver halve time skal ikke nulstille et aktivt slideshow,
      // medmindre samlingen af filer faktisk er ændret.
      var gammelSignatur = slideshowBilleder.map(function(x) { return x.url; }).sort().join("|");
      var nySignatur = nye.map(function(x) { return x.url; }).sort().join("|");
      if (gammelSignatur === nySignatur && slideshowTimer) return;
      slideshowBilleder = blandSlideshow(nye);
      slideshowIndex = 0;
      visSlideshowBillede();
      if (slideshowTimer) clearInterval(slideshowTimer);
      slideshowTimer = setInterval(function() {
        slideshowIndex++;
        if (slideshowIndex >= slideshowBilleder.length) {
          // Gentag præcis den samme rækkefølge i alle efterfølgende runder.
          slideshowIndex = 0;
        }
        visSlideshowBillede();
      }, 5000);
    })
    .catch(function(error) {
      console.log("Kunne ikke hente slideshow-billeder:", error);
    });
}

function visSlideshowBillede() {
  if (!slideshowBilleder.length) return;
  var billede = slideshowBilleder[slideshowIndex];
  var counterTekst = (slideshowIndex + 1) + " / " + slideshowBilleder.length;
  var pcImg = $("slideshowImg");
  var mobilImg = $("mobilSlideshowImg");
  if (pcImg) pcImg.src = billede.url;
  if (mobilImg) mobilImg.src = billede.url;
  setText("slideshowCounter", counterTekst);
  setText("mobilSlideshowCounter", counterTekst);
  var pcNavn = opretSlideshowNavnefelt("pcSlideshow", "slideshowKaeleNavn");
  var mobilNavn = opretSlideshowNavnefelt("mobilSlideshowOverlay", "mobilSlideshowKaeleNavn");
  if (pcNavn) pcNavn.textContent = billede.navn;
  if (mobilNavn) mobilNavn.textContent = billede.navn;
  setText("slideshowViewerNavn", billede.navn);
}

function aabnMobilSlideshow() {
  var overlay = $("mobilSlideshowOverlay");
  if (!overlay) return;
  if (slideshowBilleder.length) visSlideshowBillede();
  else hentSlideshowBillederFraGithub();
  overlay.classList.add("vis");
  overlay.setAttribute("aria-hidden", "false");
}

function lukMobilSlideshow() {
  var overlay = $("mobilSlideshowOverlay");
  if (!overlay) return;
  overlay.classList.remove("vis");
  overlay.setAttribute("aria-hidden", "true");
}

/***** MINI NÆSTE UGE – 1:1 SPEJL AF UGETAVLEN *****/

function visMiniNaesteUge() {
  var box = $("miniNaesteUge");
  var hovedUge = $("week");
  if (!box || !hovedUge || mobilVisning) return;

  box.innerHTML = "";

  /*
    Mini-tavlen bruger nu PRÆCIS de samme .day-, .day-scroll- og .event-
    elementer som hovedtavlen. Der findes derfor ikke længere en separat
    mini-event-rendering, som kan komme ud af takt med hovedtavlen.
  */
  var spejl = document.createElement("div");
  spejl.className = "week mini-mirror-week";
  spejl.setAttribute("aria-hidden", "true");

  var start = hentMandagForOffset(ugeOffset + 1);

  for (var i = 0; i < 5; i++) {
    var dato = new Date(start);
    dato.setDate(start.getDate() + i);

    var day = document.createElement("div");
    day.className = "day";
    day.innerHTML = "<h2>" + hentDagNavn(dato) + "<br><span>" + formatKortDato(dato) + "</span></h2>";

    var dagens = aktiviteterGlobal
      .filter(function(a) {
        return aktivitetSkalVisesPaaDato(a, dato) && !erSkjultDennisFri(a);
      })
      .sort(function(a, b) {
        function erFoedselsdag(x) {
          return String(x.aktivitet || x.type || x.kategori || "")
            .toLowerCase()
            .includes("fødselsdag");
        }

        var aErFoedselsdag = erFoedselsdag(a);
        var bErFoedselsdag = erFoedselsdag(b);

        if (aErFoedselsdag && !bErFoedselsdag) return -1;
        if (!aErFoedselsdag && bErFoedselsdag) return 1;

        var aErFravaer = erFravaer(a.aktivitet);
        var bErFravaer = erFravaer(b.aktivitet);

        if (aErFravaer && !bErFravaer) return 1;
        if (!aErFravaer && bErFravaer) return -1;

        return String(a.tidspunkt || "").localeCompare(String(b.tidspunkt || ""));
      });

    var dagScroll = document.createElement("div");
    dagScroll.className = "day-scroll";

    if (!dagens.length) {
      var tom = document.createElement("div");
      tom.className = "noevent";
      tom.textContent = "Ingen aktiviteter";
      dagScroll.appendChild(tom);
    } else {
      dagens.forEach(function(a) {
        var eventData = Object.assign({}, a);
        eventData._visningsDato = formatDatoInput(dato);
        dagScroll.appendChild(lavEventElement(eventData));
      });
    }

    day.appendChild(dagScroll);
    spejl.appendChild(day);
  }

  box.appendChild(spejl);

  requestAnimationFrame(function() {
    tilpasMiniSpejl();
  });
}

function tilpasMiniSpejl() {
  var box = $("miniNaesteUge");
  var spejl = box ? box.querySelector(".mini-mirror-week") : null;
  var kilde = $("week");

  if (!box || !spejl || !kilde) return;

  var kildeBredde = kilde.clientWidth;
  var kildeHoejde = kilde.clientHeight;

  if (!kildeBredde || !kildeHoejde || !box.clientWidth || !box.clientHeight) return;

  /* Først skaleres tavlen proportionalt efter bredden.
     Derefter får højden lov til at bruge næsten hele den ledige plads.
     Det giver en lidt større/læsbar mini-tavle uden at ændre klon- eller scroll-logikken. */
  var scaleX = box.clientWidth / kildeBredde;
  var proportionalHoejde = kildeHoejde * scaleX;
  var ledigHoejde = box.clientHeight;

  /* Mild lodret strækning: højst 8 %, og aldrig ud over boksen. */
  var scaleY = scaleX;
  if (proportionalHoejde < ledigHoejde) {
    scaleY = Math.min(
      ledigHoejde / kildeHoejde,
      scaleX * 1.08
    );
  }

  spejl.style.width = kildeBredde + "px";
  spejl.style.height = kildeHoejde + "px";
  spejl.style.transform = "scale(" + scaleX + ", " + scaleY + ")";

  /* Centrer tavlen lodret i den tilgængelige plads. */
  var vistHoejde = kildeHoejde * scaleY;
  spejl.style.top = Math.max(0, (ledigHoejde - vistHoejde) / 2) + "px";
}

window.addEventListener("resize", function() {
  requestAnimationFrame(tilpasMiniSpejl);
});

function hentMandagForOffset(offset) {
  var d = hentAktuelDato();
  var dag = d.getDay();

  d.setDate(
    d.getDate() +
    (dag === 0 ? -6 : 1 - dag) +
    offset * 7
  );

  return nulstilTid(d);
}


/***** VEJR *****/

function hentVejr() {
  var url =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=57.048" +
    "&longitude=9.9187" +
    "&current=temperature_2m,weather_code,wind_speed_10m,precipitation" +
    "&timezone=Europe%2FCopenhagen";

  fetch(url)
    .then(function(response) {
      return response.json();
    })
    .then(function(data) {
      if (!data || !data.current) return;

      var temp = Math.round(data.current.temperature_2m);
      var kode = data.current.weather_code;
      var vind = Math.round(data.current.wind_speed_10m);
      var nedbor = data.current.precipitation || 0;

      var vejr = fortolkVejr(kode, nedbor, vind);

      var ikon = document.querySelector(".vejr-ikon");
      var tempEl = document.querySelector(".vejr-temp");
      var tekstEl = document.querySelector(".vejr-tekst");

      if (ikon) {
        ikon.textContent = vejr.ikon;
      }

      if (tempEl) {
        tempEl.textContent = temp + "°";
      }

      if (tekstEl) {
        tekstEl.textContent = vejr.tekst + " · Vind " + vind + " m/s";
      }
    })
    .catch(function() {
      var tekstEl = document.querySelector(".vejr-tekst");

      if (tekstEl) {
        tekstEl.textContent = "Kunne ikke hente vejr";
      }
    });
}

function fortolkVejr(kode, nedbor, vind) {
  if (nedbor > 0.2) {
    return { ikon: "🌧️", tekst: "Regn" };
  }

  if (vind >= 12) {
    return { ikon: "💨", tekst: "Blæser" };
  }

  if (kode === 0) {
    return { ikon: "☀️", tekst: "Sol" };
  }

  if (kode === 1 || kode === 2) {
    return { ikon: "🌤️", tekst: "Let skyet" };
  }

  if (kode === 3) {
    return { ikon: "☁️", tekst: "Overskyet" };
  }

  if (kode >= 71 && kode <= 77) {
    return { ikon: "❄️", tekst: "Sne" };
  }

  if (kode >= 45 && kode <= 48) {
    return { ikon: "🌫️", tekst: "Tåge" };
  }

  if (kode >= 95) {
    return { ikon: "⛈️", tekst: "Torden" };
  }

  return { ikon: "🌤️", tekst: "Vejr" };
}

/* ===== MIDLERTIDIG EFTERLYSNING: TABT NØGLE ===== */
(function () {
  var VIS_TABT_NOEGLE = false; // Skift til false, når nøglen er fundet af ejeren.
  window.addEventListener("load", function () {
    if (!VIS_TABT_NOEGLE || !document.getElementById("week") || mobilVisning) return;
    var kort = document.createElement("div");
    kort.id = "flyvendeNoegle";
    kort.style.cssText = "position:fixed;left:0;top:0;width:min(230px,25vw);aspect-ratio:565/391;z-index:9000;pointer-events:none;border-radius:8px;overflow:hidden;box-shadow:0 3px 12px #0005;visibility:hidden;";
    var foto = document.createElement("img");
    foto.src = "data:image/webp;base64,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";
    foto.alt = "Fundet nøgle";
    foto.style.cssText = "display:block;width:100%;height:100%;object-fit:contain;";
    var tekst = document.createElement("div");
    tekst.textContent = "Tabt nøgle i Oasen";
    tekst.style.cssText = "position:absolute;left:0;right:0;bottom:6%;text-align:center;color:#fff;background:#263444;font:bold clamp(10px,1.4vw,18px)/1.35 Arial,sans-serif;padding:4px 2px;";
    kort.appendChild(foto);
    kort.appendChild(tekst);
    document.body.appendChild(kort);
    var x = 20, y = 40, vx = 65, vy = 48, sidst = null;
    function flyt(t) {
      var dt = sidst === null ? 0 : Math.min((t-sidst)/1000, 0.05);
      sidst = t;
      var maxX = Math.max(0, window.innerWidth-kort.offsetWidth);
      var maxY = Math.max(0, window.innerHeight-kort.offsetHeight);
      x += vx*dt; y += vy*dt;
      if (x >= maxX) { x = maxX; vx = -Math.abs(vx); }
      else if (x <= 0) { x = 0; vx = Math.abs(vx); }
      if (y >= maxY) { y = maxY; vy = -Math.abs(vy); }
      else if (y <= 0) { y = 0; vy = Math.abs(vy); }
      kort.style.transform = "translate3d("+x+"px,"+y+"px,0)";
      kort.style.visibility = document.body.classList.contains("loading") ? "hidden" : "visible";
      requestAnimationFrame(flyt);
    }
    requestAnimationFrame(flyt);
  });
})();
