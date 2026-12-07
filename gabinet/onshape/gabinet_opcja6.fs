FeatureScript 2796;
import(path : "onshape/std/common.fs", version : "2796.0");
// ^ Dwie linie powyżej: jeśli Onshape zgłosi błąd wersji, ZOSTAW nagłówek, który Onshape
//   wstawił sam w nowym Feature Studio, i wklej wszystko od tej linii w dół.

// =====================================================================================
// Gabinet Leśmiana – układ „opcja 6” (wersja 5 planera):
//   łóżko stałe 140×200 przy ścianie zachodniej (wezgłowie na południu),
//   biurko L pod oknem + przedłużenie przy ścianie E, proste półki na kątownikach w narożniku NE.
//
// Układ współrzędnych części (mm): początek = narożnik SW na poziomie podłogi,
//   X → wschód (0..3440), Y → północ (0..3580, ściana z oknem przy Y = 3580), Z ↑ (sufit 2833).
// Wewnątrz skryptu współrzędne podaje się jak w planerze: x od ściany W, y od ściany N (na południe).
//
// Nazwy części:  BIU-…  biurko (do wykonania),  POL-…  półki (do wykonania),
//                KAT-…  kątowniki (zakup),      PROP-… propozycja konstrukcji (do potwierdzenia przez wykonawcę),
//                REF-…  pokój i meble (tylko odniesienie, nie do wykonania).
// Źródło wymiarów: krzyszur/websites_open, gabinet/src/layouts.js (ROOM, workzone(), układ id 6).
// =====================================================================================

export enum DeskVariant
{
    annotation { "Name" : "Blat ciągły na wymiar 2720×700" }
    FULL,
    annotation { "Name" : "Biurko ze sklepu 1800×700 + blat we wnęce 887×700" }
    STORE
}

const TOP_T = { (millimeter) : [12, 38, 60] } as LengthBoundSpec;
const PANEL_T = { (millimeter) : [12, 30, 50] } as LengthBoundSpec;
const SHELF_T = { (millimeter) : [12, 25, 50] } as LengthBoundSpec;
const SHELF_D = { (millimeter) : [150, 320, 450] } as LengthBoundSpec;
const SHELF_Z = { (millimeter) : [800, 1100, 2400] } as LengthBoundSpec;
const SHELF_PITCH = { (millimeter) : [200, 350, 600] } as LengthBoundSpec;
const N_LEN = { (millimeter) : [200, 440, 840] } as LengthBoundSpec;
const SPACING = { (millimeter) : [200, 450, 900] } as LengthBoundSpec;
const LEVELS = { (unitless) : [1, 4, 8] } as IntegerBoundSpec;

// pokój (mm, współrzędne planera)
const RW = 3440;   // szerokość W–E
const RD = 3580;   // głębokość N–S
const RH = 2833;   // wysokość
const DESK_TOP = 740;

annotation { "Feature Type Name" : "Gabinet – opcja 6 (biurko + półki)",
             "Feature Type Description" : "Biurko L i proste półki na kątownikach w narożniku NE, z pokojem i meblami jako odniesienie." }
export const gabinetOpcja6 = defineFeature(function(context is Context, id is Id, definition is map)
    precondition
    {
        annotation { "Name" : "Wariant biurka", "UIHint" : UIHint.SHOW_LABEL }
        definition.deskVariant is DeskVariant;

        annotation { "Name" : "Grubość blatu" }
        isLength(definition.topT, TOP_T);

        annotation { "Name" : "Grubość boku (nogi) biurka" }
        isLength(definition.panelT, PANEL_T);

        annotation { "Name" : "Podkonstrukcja biurka (propozycja)", "Default" : true }
        definition.showSupport is boolean;

        annotation { "Name" : "Liczba poziomów półek" }
        isInteger(definition.levels, LEVELS);

        annotation { "Name" : "Wysokość spodu najniższej półki" }
        isLength(definition.shelfZ0, SHELF_Z);

        annotation { "Name" : "Rozstaw poziomów (spód–spód)" }
        isLength(definition.shelfPitch, SHELF_PITCH);

        annotation { "Name" : "Grubość półki" }
        isLength(definition.shelfT, SHELF_T);

        annotation { "Name" : "Głębokość półki" }
        isLength(definition.shelfD, SHELF_D);

        annotation { "Name" : "Długość półki na ścianie N (od narożnika)" }
        isLength(definition.nLen, N_LEN);

        annotation { "Name" : "Maks. rozstaw kątowników" }
        isLength(definition.maxSpacing, SPACING);

        annotation { "Name" : "Pokaż pokój (ściany, okno, słup, grzejnik, gniazdka)", "Default" : true }
        definition.showRoom is boolean;

        annotation { "Name" : "Pokaż pozostałe meble (łóżko, ława, komoda, szafka, drukarka)", "Default" : true }
        definition.showFurniture is boolean;
    }
    {
        const n = new box(0);
        const topT = round(definition.topT / millimeter);
        const pT = round(definition.panelT / millimeter);
        const sT = round(definition.shelfT / millimeter);
        const sD = round(definition.shelfD / millimeter);
        const z0 = round(definition.shelfZ0 / millimeter);
        const pitch = round(definition.shelfPitch / millimeter);
        const nLen = round(definition.nLen / millimeter);
        const maxSp = round(definition.maxSpacing / millimeter);
        const topZ0 = DESK_TOP - topT;

        const OAK = color(0.79, 0.63, 0.42);
        const WHITE = color(0.95, 0.94, 0.91);
        const STEEL = color(0.15, 0.15, 0.16);
        const PROP = color(0.85, 0.45, 0.2);
        const REF = color(0.6, 0.6, 0.6, 0.25);
        const FURN = color(0.73, 0.54, 0.33, 0.45);

        // ---------------- BIURKO ----------------
        if (definition.deskVariant == DeskVariant.FULL)
        {
            plk(context, id, n, "BIU-01 Blat A pod oknem " ~ dims(2720, 700, topT), 720, 3440, 0, 700, topZ0, DESK_TOP, OAK);
            plk(context, id, n, "BIU-03 Bok W biurka " ~ dims(pT, 660, topZ0), 720, 720 + pT, 20, 680, 0, topZ0, WHITE);
        }
        else
        {
            plk(context, id, n, "REF-Biurko ze sklepu 1800×700 (zakup)", 753, 2553, 0, 700, 0, DESK_TOP, color(0.85, 0.82, 0.76, 0.6));
            plk(context, id, n, "BIU-01 Blat C we wnęce " ~ dims(887, 700, topT), 2553, 3440, 0, 700, topZ0, DESK_TOP, OAK);
        }
        plk(context, id, n, "BIU-02 Blat B przedłużenie przy ścianie E " ~ dims(700, 850, topT), 2740, 3440, 700, 1550, topZ0, DESK_TOP, OAK);
        plk(context, id, n, "BIU-04 Bok S przedłużenia " ~ dims(660, pT, topZ0), 2760, 3420, 1550 - pT, 1550, 0, topZ0, WHITE);

        // kontenery szuflad pod blatem (wymiary z planera, do doboru prowadnic)
        plk(context, id, n, "BIU-05 Szuflady pod blatem 800×600 (przybory, A3)", 2600, 3400, 50, 650, topZ0 - 95, topZ0, WHITE);
        plk(context, id, n, "BIU-06 Szuflady pod blatem 620×720 (rysunki)", 2780, 3400, 740, 1460, topZ0 - 95, topZ0, WHITE);

        if (definition.showSupport)
        {
            // listwy nośne na ścianach (tylko tam, gdzie jest mur: wnęka N od krawędzi okna i ściana E)
            plk(context, id, n, "PROP-Listwa nośna ściana N 880×20×40", 2560, 3440, 0, 20, topZ0 - 40, topZ0, PROP);
            plk(context, id, n, "PROP-Listwa nośna ściana E 20×1500×40", 3420, 3440, 20, 1520, topZ0 - 40, topZ0, PROP);
            if (definition.deskVariant == DeskVariant.FULL)
            {
                // nad oknem blat nie ma ściany z tyłu – dwa profile usztywniające od boku W do strefy wnęki
                plk(context, id, n, "PROP-Profil stalowy przedni 40×40 L=1830", 720 + pT, 2580, 640, 680, topZ0 - 40, topZ0, PROP);
                plk(context, id, n, "PROP-Profil stalowy tylny 40×40 L=1830", 720 + pT, 2580, 20, 60, topZ0 - 40, topZ0, PROP);
            }
        }

        // ---------------- PÓŁKI (proste deski) ----------------
        // deska N wchodzi w narożnik NE, deska E zaczyna się za nią ze szczeliną 2 mm
        const gap = 2;
        const eY0 = sD + gap;
        const eY1 = 1550;                    // jak w planerze: do końca przedłużenia biurka
        const nX0 = RW - nLen;
        const nBr = brackets(nX0, RW, maxSp);
        const eBr = brackets(eY0, eY1, maxSp);
        for (var i = 0; i < definition.levels; i += 1)
        {
            const zb = z0 + i * pitch;       // spód półki
            const lv = toString(i + 1);
            plk(context, id, n, "POL-N" ~ lv ~ " Półka ściana N " ~ dims(nLen, sD, sT), nX0, RW, 0, sD, zb, zb + sT, WHITE);
            plk(context, id, n, "POL-E" ~ lv ~ " Półka ściana E " ~ dims(eY1 - eY0, sD, sT), RW - sD, RW, eY0, eY1, zb, zb + sT, WHITE);
            for (var k = 0; k < size(nBr); k += 1)
                bracket(context, id, n, "KAT-N" ~ lv ~ "." ~ toString(k + 1), "N", nBr[k], zb, sD, STEEL);
            for (var k = 0; k < size(eBr); k += 1)
                bracket(context, id, n, "KAT-E" ~ lv ~ "." ~ toString(k + 1), "E", eBr[k], zb, sD, STEEL);
        }

        // ---------------- POKÓJ (odniesienie) ----------------
        if (definition.showRoom)
        {
            const t = 100;
            // ściana N z otworem okna (x 711–2553, parapet 500, nadproże 2450)
            plk(context, id, n, "REF-Ściana N lewa", -t, 711, -t, 0, 0, RH, REF);
            plk(context, id, n, "REF-Ściana N prawa (wnęka)", 2553, RW + t, -t, 0, 0, RH, REF);
            plk(context, id, n, "REF-Ściana N pod oknem (parapet 500)", 711, 2553, -t, 0, 0, 500, REF);
            plk(context, id, n, "REF-Ściana N nad oknem (nadproże 2450)", 711, 2553, -t, 0, 2450, RH, REF);
            // ściana S z drzwiami (x 2426–3270, h 2200)
            plk(context, id, n, "REF-Ściana S lewa", -t, 2426, RD, RD + t, 0, RH, REF);
            plk(context, id, n, "REF-Ściana S prawa", 3270, RW + t, RD, RD + t, 0, RH, REF);
            plk(context, id, n, "REF-Ściana S nad drzwiami", 2426, 3270, RD, RD + t, 2200, RH, REF);
            plk(context, id, n, "REF-Ściana W", -t, 0, 0, RD, 0, RH, REF);
            plk(context, id, n, "REF-Ściana E", RW, RW + t, 0, RD, 0, RH, REF);
            plk(context, id, n, "REF-Słup 801×820", 2639, RW, 1609, 2429, 0, RH, REF);
            plk(context, id, n, "REF-Grzejnik", 1130, 2350, 0, 150, 40, 400, color(0.9, 0.9, 0.9, 0.5));
            // gniazdka 85×85 (dolna krawędź)
            plk(context, id, n, "REF-Gniazdko G1", 324, 409, 0, 10, 260, 345, STEEL);
            plk(context, id, n, "REF-Gniazdko G2", RW - 162 - 85, RW - 162, 0, 10, 260, 345, STEEL);
            plk(context, id, n, "REF-Gniazdko G3 (wys. założona)", RW - 10, RW, 348, 433, 260, 345, STEEL);
            plk(context, id, n, "REF-Gniazdko G4", 0, 10, RD - 940 - 85, RD - 940, 263, 348, STEEL);
            plk(context, id, n, "REF-Włącznik W1", 2200, 2285, RD - 10, RD, 1250, 1335, STEEL);
        }

        // ---------------- MEBLE opcji 6 (odniesienie) ----------------
        if (definition.showFurniture)
        {
            plk(context, id, n, "REF-Łóżko 140×200 (wezgłowie S)", 0, 1400, 1550, 3550, 0, 500, FURN);
            plk(context, id, n, "REF-Ława 140×40×45", 0, 1400, 1080, 1480, 0, 450, FURN);
            plk(context, id, n, "REF-Szafka nocna 40×40×55", 1420, 1820, 3130, 3530, 0, 550, FURN);
            plk(context, id, n, "REF-Komoda 75×40×85 przy słupie", 2235, 2635, 1650, 2400, 0, 850, FURN);
            plk(context, id, n, "REF-Monstera Ø42 (obrys)", 90, 510, 90, 510, 0, 1200, color(0.18, 0.42, 0.23, 0.35));
            plk(context, id, n, "REF-Drukarka 42×32×20", RW - 430, RW - 10, 0, 320, z0 + sT, z0 + sT + 200, color(0.23, 0.24, 0.26, 0.6));
        }
    });

// prostopadłościan w układzie planera: x od ściany W, y od ściany N (na południe), z od podłogi [mm]
function plk(context is Context, id is Id, n is box, name is string, x0 is number, x1 is number, y0 is number, y1 is number, z0 is number, z1 is number, col is Color)
{
    n[] += 1;
    const sid = id + ("p" ~ toString(n[]));
    fCuboid(context, sid, {
                "corner1" : vector(min(x0, x1), RD - max(y0, y1), min(z0, z1)) * millimeter,
                "corner2" : vector(max(x0, x1), RD - min(y0, y1), max(z0, z1)) * millimeter
            });
    const q = qCreatedBy(sid, EntityType.BODY);
    setProperty(context, { "entities" : q, "propertyType" : PropertyType.NAME, "value" : name });
    setProperty(context, { "entities" : q, "propertyType" : PropertyType.APPEARANCE, "value" : col });
}

// kątownik z płaskownika 30×4: ramię pionowe 200 na ścianie + ramię poziome (głębokość półki − 30) pod półką
function bracket(context is Context, id is Id, n is box, name is string, wall is string, c is number, zb is number, sD is number, col is Color)
{
    const w = 15;
    const t = 4;
    const arm = sD - 30;
    if (wall == "N")
    {
        plk(context, id, n, name ~ " Kątownik 200×" ~ toString(arm) ~ " (pion)", c - w, c + w, 0, t, zb - 200, zb, col);
        plk(context, id, n, name ~ " Kątownik 200×" ~ toString(arm) ~ " (poziom)", c - w, c + w, t, arm, zb - t, zb, col);
    }
    else
    {
        plk(context, id, n, name ~ " Kątownik 200×" ~ toString(arm) ~ " (pion)", RW - t, RW, c - w, c + w, zb - 200, zb, col);
        plk(context, id, n, name ~ " Kątownik 200×" ~ toString(arm) ~ " (poziom)", RW - arm, RW - t, c - w, c + w, zb - t, zb, col);
    }
}

// rozmieszczenie kątowników: odsunięcie 80 mm od końców, równe odstępy nie większe niż maxSp
function brackets(a is number, b is number, maxSp is number) returns array
{
    const inset = 80;
    const span = (b - a) - 2 * inset;
    const gaps = max(1, ceil(span / maxSp));
    var out = [];
    for (var i = 0; i <= gaps; i += 1)
        out = append(out, round(a + inset + i * span / gaps));
    return out;
}

function dims(a is number, b is number, c is number) returns string
{
    return toString(round(a)) ~ "×" ~ toString(round(b)) ~ "×" ~ toString(round(c));
}
