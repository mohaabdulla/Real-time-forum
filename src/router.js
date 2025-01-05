function navigate(event, viewName) {
    event.preventDefault(); 
    showView(viewName); 


    history.pushState({ view: viewName }, '', '/' + viewName);
}

function showView(viewName) {

    document.querySelectorAll('.view').forEach(view => view.style.display = 'none');
    document.getElementById(viewName + '-view').style.display = 'block'; 
}


window.onpopstate = function(event) {
    if (event.state && event.state.view) {
        showView(event.state.view); 
    }
};


document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname.split('/')[1] || 'home';
    showView(path); 
});

