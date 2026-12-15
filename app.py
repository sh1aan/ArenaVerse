"""ArenaVerse: 25 sports, three roles (player, manager, referee), 3D mini-games."""
from flask import Flask, render_template, abort, Response, request, url_for

app = Flask(__name__)
BRAND = "ArenaVerse"                       # change the name here
FORM_URL = "https://formspree.io/f/your-id"  # your form service endpoint
GA_ID = ""                                 # optional analytics ID (adds a cookie notice duty)

# slug, name, emoji, hue, tagline, origin
_RAW = [
 ("football","Football","⚽",140,"The world’s game.","Rules codified in England, 1863."),
 ("cricket","Cricket","🏏",95,"A bat, a ball and a billion fans.","England, 16th century."),
 ("basketball","Basketball","🏀",25,"Fast, high and invented on purpose.","James Naismith, USA, 1891."),
 ("tennis","Tennis","🎾",70,"Love, deuce and four Grand Slams.","Modern lawn tennis, England, 1870s."),
 ("badminton","Badminton","🏸",180,"The fastest racket sport.","Evolved from Poona in British India, 1870s."),
 ("hockey","Hockey","🏑",120,"India’s golden game.","Modern rules in England, 1800s."),
 ("volleyball","Volleyball","🏐",45,"Keep it off the floor.","William G. Morgan, USA, 1895."),
 ("baseball","Baseball","⚾",10,"A bat, a diamond, a long summer.","USA, mid-1800s."),
 ("rugby","Rugby","🏉",150,"Hard hits, handled by gentlemen.","Rugby School, England, 1800s."),
 ("table-tennis","Table Tennis","🏓",200,"Lightning reflexes, tiny table.","England, 1880s parlour game."),
 ("golf","Golf","⛳",110,"The fewest strokes wins.","Scotland, 15th century."),
 ("athletics","Athletics","🏃",350,"Faster, higher, stronger.","Ancient Olympic Games, Greece."),
 ("swimming","Swimming","🏊",195,"Won by hundredths of a second.","Competitive racing in 1800s Britain."),
 ("boxing","Boxing","🥊",0,"The sweet science.","Queensberry Rules, 1867."),
 ("kabaddi","Kabaddi","🤼",30,"Breathe in, raid, don’t get caught.","Ancient India."),
 ("formula-1","Formula 1","🏎️",5,"Engineering at 350 km/h.","First World Championship, 1950."),
 ("chess","Chess","♟️",260,"Sixty-four squares, endless ideas.","Chaturanga, India, ~6th century."),
 ("archery","Archery","🏹",85,"One arrow, one breath.","Prehistoric."),
 ("handball","Handball","🤾",210,"Throw, jump, score.","Northern Europe, late 1800s."),
 ("cycling","Cycling","🚴",60,"Two wheels, one engine: you.","Bicycle racing from the 1860s."),
 ("wrestling","Wrestling","🤼‍♂️",15,"Strength and technique.","One of the oldest sports; ancient Olympics."),
 ("american-football","American Football","🏈",20,"Inches matter.","USA, late 1800s."),
 ("ice-hockey","Ice Hockey","🏒",200,"Speed on a frozen sheet.","Canada, 1870s."),
 ("weightlifting","Weightlifting","🏋️",280,"Snatch, clean and jerk.","Olympic since 1896."),
 ("snooker","Snooker","🎱",130,"Cue, chalk, patience.","British Army officers in India, 1875."),
]
SPORTS = [dict(zip(("slug","name","emoji","hue","tag","origin"), r)) for r in _RAW]
BY_SLUG = {s["slug"]: s for s in SPORTS}

PAGES = {
 "about": ("About", "<p>%s lets you step into 25 sports as a <b>player</b>, a <b>manager</b> or a <b>referee</b>. Pick a sport, pick a role, and play a quick 3D challenge.</p>" % BRAND),
 "privacy": ("Privacy Policy", "<p><i>Template: have a lawyer review before relying on it.</i></p><p>%s stores your display name only in your own browser. We do not sell data. If you add analytics or a contact form service, list them here.</p>" % BRAND),
 "terms": ("Terms of Use", "<p><i>Template: have a lawyer review before relying on it.</i></p><p>%s is provided as is, for fun. Results shown are game results, not real match data.</p>" % BRAND),
}

@app.context_processor
def inject():
    return dict(BRAND=BRAND, GA_ID=GA_ID, NAV=[("home","Home"),("sports","Sports"),("about","About"),("contact","Contact")])

@app.route("/")
def home(): return render_template("home.html", sports=SPORTS)

@app.route("/sports")
def sports(): return render_template("home.html", sports=SPORTS, list_only=True)

@app.route("/sport/<slug>")
def sport(slug):
    s = BY_SLUG.get(slug) or abort(404)
    return render_template("sport.html", s=s)

@app.route("/contact")
def contact(): return render_template("page.html", title="Contact", body="", contact=True, form_url=FORM_URL)

def _make(key):
    def view():
        t, b = PAGES[key]
        return render_template("page.html", title=t, body=b)
    return view
for _k in PAGES:
    app.add_url_rule("/" + _k, endpoint=_k, view_func=_make(_k))

@app.route("/sitemap.xml")
def sitemap():
    root = request.url_root.rstrip("/")
    paths = ["/", "/sports", "/about", "/contact", "/privacy", "/terms"] + ["/sport/" + s["slug"] for s in SPORTS]
    xml = "".join("<url><loc>%s%s</loc></url>" % (root, p) for p in paths)
    return Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">%s</urlset>' % xml, mimetype="application/xml")

@app.route("/robots.txt")
def robots(): return Response("User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n" % request.url_root.rstrip("/"), mimetype="text/plain")

@app.after_request
def secure(r):
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    r.headers["X-Frame-Options"] = "DENY"
    return r

if __name__ == "__main__":
    app.run(debug=True)
