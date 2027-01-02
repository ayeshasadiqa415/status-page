# Status Page

A public page that shows whether your services are working, how reliable they have been, and what is being done about problems. Built with Next.js and JavaScript.

![The status page with a current incident and 90 days of uptime per service](docs/screenshot.png)

## What it does

- **Current status** of each service, refreshed every minute.
- **90 days of uptime** per service. Point at a day, or use the arrow keys, to see what happened.
- **Incidents** with their updates, from the first report to the solution.
- **Team page** at `/admin` for reporting incidents and posting updates.
- **JSON API** and an **RSS feed**.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
cp .env.example .env.local   # then set STATUS_API_TOKEN
npm run dev
```

Open http://localhost:3000. The first start creates sample data in `data/status.json`. Use your token to sign in at `/admin`.

With Docker, you can start the [published image](https://github.com/ayeshasadiqa415/status-page/pkgs/container/status-page) without downloading the code:

```sh
docker run -p 3000:3000 -e STATUS_API_TOKEN=change-me -v status-data:/data ghcr.io/ayeshasadiqa415/status-page
```

To build the image yourself, run `docker build -t status-page .`.

`npm test` runs the tests.

## API

| Request                           | Purpose                                |
| --------------------------------- | -------------------------------------- |
| `GET /api/status`                 | Status and uptime of all services      |
| `POST /api/incidents`             | Report an incident                     |
| `POST /api/incidents/:id/updates` | Add an update, or resolve the incident |
| `GET /feed.xml`                   | RSS feed of all updates                |

Writing needs the token:

```sh
curl http://localhost:3000/api/incidents \
  -H "Authorization: Bearer $STATUS_API_TOKEN" \
  -d '{"title":"Payouts are late","impact":"degraded","componentIds":["payments"],"message":"We are looking into it."}'
```

`impact` is `degraded` or `outage`. An update has a `message` and a `stage`: `investigating`, `identified`, `monitoring` or `resolved`.

## How it works

**Uptime comes from the incidents.** Only outages count as downtime. Overlapping outages are counted once, and an outage across midnight is split between both days. The result is rounded down, so 99.996% is never shown as 100%. See [`status.js`](lib/status.js).

**Data lives in one JSON file,** which suits a page that is read often and changed rarely. Changes run one at a time and replace the file in one step, so a crash cannot leave it half written. This needs a single server with a permanent disk; to run several servers, replace [`store.js`](lib/store.js) with a database.

**Pages are rendered on the server,** so the status is readable without JavaScript. Only the day-by-day chart, local times, refreshing and the forms run in the browser.
