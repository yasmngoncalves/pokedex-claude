/**
 * main.js — Ponto de entrada da aplicação
 * Depende de: api.js, render.js, effects.js (carregados antes)
 */

(function () {
  var api     = window.PokeApp.api;
  var render  = window.PokeApp.render;
  var effects = window.PokeApp.effects;

  /* ── Estado ── */
  var state = {
    normalSprite: '',
    shinySprite:  '',
    isShiny:      false,
  };

  /* ── Referências DOM ── */
  var ui = {
    searchInput: document.getElementById('searchInput'),
    loader:      document.getElementById('loader'),
    errorMsg:    document.getElementById('errorMsg'),
    mainSection: document.getElementById('mainSection'),
    cardInner:   document.getElementById('cardInner'),
    cardImage:   document.getElementById('cardImage'),
    shinyBtn:    document.getElementById('shinyBtn'),
  };

  /* ── Inicialização ── */
  effects.initTiltEffect(ui.cardInner);
  bindEvents();
  loadPokemon('charizard');

  /* ── Eventos ── */
  function bindEvents() {
    ui.searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') handleSearch();
    });

    document.getElementById('btnSearch').addEventListener('click', handleSearch);
    document.getElementById('btnRandom').addEventListener('click', handleRandom);
    ui.shinyBtn.addEventListener('click', toggleShiny);

    document.querySelectorAll('[data-pokemon]').forEach(function (el) {
      el.addEventListener('click', function () { loadPokemon(el.dataset.pokemon); });
    });
  }

  function handleSearch() {
    var val = ui.searchInput.value.trim().toLowerCase();
    if (!val) return;
    loadPokemon(val);
  }

  function handleRandom() {
    loadPokemon(api.randomPokemonId());
  }

  function toggleShiny() {
    state.isShiny = !state.isShiny;
    ui.cardImage.src = state.isShiny ? state.shinySprite : state.normalSprite;
    ui.shinyBtn.classList.toggle('active', state.isShiny);
  }

  /* ── Fluxo principal ── */
  async function loadPokemon(nameOrId) {
    setLoading(true);
    try {
      var pokemon  = await api.fetchPokemon(nameOrId);
      var species  = await api.fetchSpecies(pokemon.species.url);
      var evoData  = await api.fetchEvolutionChain(species.evolution_chain.url);

      state.isShiny = false;
      ui.shinyBtn.classList.remove('active');

      var sprites         = render.renderCard(pokemon);
      state.normalSprite  = sprites.normalSprite;
      state.shinySprite   = sprites.shinySprite;

      render.renderSpecies(species);
      await render.renderEvolutions(evoData.chain, pokemon.name, loadPokemon);

      setVisible(true);
    } catch (err) {
      console.error(err);
      setVisible(false, true);
    } finally {
      setLoading(false);
    }
  }

  /* ── UI helpers ── */
  function setLoading(active) {
    ui.loader.classList.toggle('active', active);
    if (active) {
      ui.errorMsg.classList.remove('active');
      ui.mainSection.classList.remove('active');
    }
  }

  function setVisible(show, error) {
    ui.mainSection.classList.toggle('active', show);
    ui.errorMsg.classList.toggle('active', !!error);
  }
})();
