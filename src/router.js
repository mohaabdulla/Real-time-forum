const route = (event) =>  {
    event = event || window.event;
    event.preventDefault();
    window.history.pushState({}, "", event.target.href);
    handleLocation();
}

const routes = {
    "/": "/static/template/index.html",
}

const handelLocation = async () => {
    const path = window.location.pathname;
    const route = routes[path] 
    const html = await fetch(route).then((data) => data.text());
    document.getElementById("main-page").innerHTML = html;
}

window.onpopstate = handelLocation;
window.route = route;

handelLocation();