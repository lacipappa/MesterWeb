MesterWeb – háromnyelvű, külön URL-es SEO-felépítés

Spanyol oldalak: a gyökérben maradnak (pl. /, /examples.html).
Angol oldalak: /en/ könyvtárban (pl. /en/, /en/examples.html).
Magyar oldalak: /hu/ könyvtárban (pl. /hu/, /hu/examples.html).

Minden nyelvi oldal saját canonical URL-t, es-ES/en/hu hreflang kapcsolatokat és x-default spanyol változatot kapott. A sitemap.xml mind a 27 nyelvi URL-t tartalmazza.

A nyelvváltó mostantól valódi HTML linkekkel navigál az azonos aloldal nyelvi változatára. A nyelvet az URL határozza meg, nem a localStorage. A főoldali és példák oldali fordítások a /lang/*.json fájlokból töltődnek be abszolút útvonalon.

A HERO bemutatóoldalak és a teljes weboldal demók eredeti gyökérútvonalai változatlanok; az angol és magyar főoldalakról is a gyökérben elhelyezett demo mappák nyílnak meg.

Kiadás előtti ellenőrzés: minden nyelvi HTML a megfelelő html lang értéket, önmagára mutató canonicalt, kölcsönös hreflang linkeket, nyelvhelyes title/description tartalmat és lokalizált belső navigációt tartalmaz.

Megjegyzés a meglévő Digitális rendszerek oldalhoz: az eredeti forrás a /LaszloNyelv/ útvonalat és a /LaszloNyelv/pic/overview.jpg képet hivatkozza, de ez a könyvtár nem szerepelt a feldolgozott ZIP-ben. A linkeket változatlanul hagytam; GitHubon ellenőrizd, hogy ez a mappa külön jelen van-e a tárhelyen.
