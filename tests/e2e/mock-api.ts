import http from 'http';
import url from 'url';

const PORT = 3333;
let currentMode = 'inaktiv';

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url || '', true);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Helper to change mode via API (from Playwright tests)
  if (parsedUrl.pathname === '/__set_mode') {
    currentMode = (parsedUrl.query.mode as string) || 'inaktiv';
    res.end(JSON.stringify({ success: true, mode: currentMode }));
    return;
  }

  if (parsedUrl.pathname?.includes('/items/ticket_promotion')) {
    if (
      currentMode === 'vorab_reservierung' ||
      currentMode === 'vorab_reservierung_ohne_untertitel'
    ) {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'vorab_reservierung',
            titel: 'Sommernachtstraum',
            untertitel: 'Darf im Vorab-Modus nicht erscheinen',
            vorab_titel: 'VORSCHAU: Sommernachtstraum',
            vorab_untertitel:
              currentMode === 'vorab_reservierung'
                ? 'Premiere im Frühling 2027'
                : null,
            kurzbeschreibung: 'Bald im Kino!',
            vorab_text: 'Tickets bald verfügbar.',
            vorab_bild: null,
            ticketlotse_link: 'https://ticketlotse.test',
          },
        }),
      );
    } else if (currentMode === 'ticket_promotion') {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'ticket_promotion',
            titel: 'Hamlet',
            untertitel: 'Jetzt Karten für Hamlet sichern',
            vorab_untertitel: 'Darf bei voller Promotion nicht erscheinen',
            kurzbeschreibung: 'Sein oder nicht sein.',
            ticketlotse_link: 'https://ticketlotse.test',
            tickets_online_reservieren_status: 'aktiv',
            termin_1: '2026-11-01T20:00:00Z',
            teaser_fotos: [],
          },
        }),
      );
    } else if (currentMode === 'ticket_promotion_inactive_link') {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'ticket_promotion',
            titel: 'Hamlet (Reservierung inaktiv)',
            kurzbeschreibung: 'Sein oder nicht sein.',
            ticketlotse_link: 'https://ticketlotse.test',
            tickets_online_reservieren_status: 'deaktiviert',
            termin_1: '2026-11-01T20:00:00Z',
            teaser_fotos: [],
          },
        }),
      );
    } else if (currentMode === 'ticket_promotion_hidden_link') {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'ticket_promotion',
            titel: 'Hamlet (Reservierung ausgeblendet)',
            kurzbeschreibung: 'Sein oder nicht sein.',
            ticketlotse_link: 'https://ticketlotse.test',
            tickets_online_reservieren_status: 'ausgeblendet',
            termin_1: '2026-11-01T20:00:00Z',
            teaser_fotos: [],
          },
        }),
      );
    } else if (currentMode === 'ticket_promotion_missing_link') {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'ticket_promotion',
            titel: 'Hamlet (Kein Link)',
            kurzbeschreibung: 'Sein oder sein.',
            ticketlotse_link: null,
            tickets_online_reservieren_status: 'aktiv',
            termin_1: '2026-11-01T20:00:00Z',
            teaser_fotos: [],
          },
        }),
      );
    } else {
      res.end(
        JSON.stringify({
          data: {
            anzeige_modus: 'inaktiv',
            titel: 'Saison 2026',
          },
        }),
      );
    }
    return;
  }

  if (parsedUrl.pathname?.includes('/items/stuecke')) {
    res.end(
      JSON.stringify({
        data: [
          {
            id: 'old-play',
            titel: 'Ein tolles altes Stück',
            synopsis: 'Dies war ein sehr erfolgreiches Stück.',
            auffuehrung_im_jahr: 2024,
            slug: 'altes-stueck',
            veroffentlicht: true,
            spieler: [
              {
                rolle_name: 'Hauptrolle',
                rolle_beschreibung: 'Ein wichtiger Charakter',
                spieler_foto: { id: 'special-role-photo' },
                theatermenschen_id: {
                  name: 'Max Mustermann',
                  foto: { id: 'max-photo' },
                },
              },
              {
                rolle_name: 'Nebenrolle',
                rolle_beschreibung: 'Ein netter Nachbar',
                spieler_foto: null,
                theatermenschen_id: {
                  name: 'Erika Musterfrau',
                  foto: { id: 'erika-photo' },
                },
              },
            ],
          },
        ],
      }),
    );
    return;
  }

  if (parsedUrl.pathname?.includes('/items/startseite')) {
    res.end(
      JSON.stringify({
        data: {
          emotionen_titel: 'Willkommen',
          emotionen_gallerie: [
            { directus_files_id: { id: 'emotion-1', width: 800, height: 600 } },
            { directus_files_id: { id: 'emotion-2', width: 800, height: 600 } },
          ],
          impressionen_gallerie: [],
        },
      }),
    );
    return;
  }

  if (parsedUrl.pathname?.includes('/items/theatermenschen')) {
    res.end(
      JSON.stringify({
        data: [
          {
            id: '1',
            name: 'Max Mustermann',
            funktionen: 'Schauspieler',
            aktiver_theatermensch: true,
            vorstandsmitglied: false,
          },
        ],
      }),
    );
    return;
  }

  if (parsedUrl.pathname?.includes('/items/sponsoren')) {
    res.end(
      JSON.stringify({
        data: [
          {
            id: '1',
            unternehmen: 'Test Sponsor',
            link: 'https://test.com',
          },
        ],
      }),
    );
    return;
  }

  if (parsedUrl.pathname?.includes('/items/kontakt_seite')) {
    res.end(
      JSON.stringify({
        data: {
          email: 'test@test.com',
          faq: [],
          location_name: 'Test Ort',
          map_embed: '',
        },
      }),
    );
    return;
  }

  if (
    parsedUrl.pathname?.includes('/items/impressum') ||
    parsedUrl.pathname?.includes('/items/datenschutz')
  ) {
    res.end(
      JSON.stringify({
        data: {
          content: 'Legal content',
        },
      }),
    );
    return;
  }

  if (parsedUrl.pathname?.includes('/items/backstage')) {
    res.end(
      JSON.stringify({
        data: {
          id: 'backstage-singleton',
          titel: 'Hinter den Kulissen',
          beschreibung:
            '<p>Hier bekommt ihr einen exklusiven Einblick backstage bei der Theatergruppe Kleinraming.</p>',
          backstage_gallerie: [
            {
              directus_files_id: { id: 'backstage-1', width: 800, height: 600 },
            },
            {
              directus_files_id: { id: 'backstage-2', width: 800, height: 600 },
            },
          ],
        },
      }),
    );
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Mock Directus API running at http://localhost:${PORT}`);
});
