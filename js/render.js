/**
 * render.js — Funções de renderização do DOM
 * Expõe funções em window.PokeApp.render
 * Depende de: api.js (carregado antes)
 */

window.PokeApp = window.PokeApp || {};

window.PokeApp.render = (function () {
  var api = window.PokeApp.api;

  var STAT_LABELS = {
    hp:               'HP',
    attack:           'ATK',
    defense:          'DEF',
    'special-attack': 'SpA',
    'special-defense':'SpD',
    speed:            'SPD',
  };
  var MAX_STAT = 255;

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /* ── Carta principal ── */
  function renderCard(data) {
    var primaryType = data.types[0].type.name;

    document.getElementById('cardInner').className = 'card-inner bg-' + primaryType;

    var hp = 0;
    for (var i = 0; i < data.stats.length; i++) {
      if (data.stats[i].stat.name === 'hp') { hp = data.stats[i].base_stat; break; }
    }
    document.getElementById('cardHp').textContent   = hp;
    document.getElementById('cardName').textContent = capitalize(data.name);
    document.getElementById('cardId').textContent   = '#' + String(data.id).padStart(3, '0');

    document.getElementById('cardTypes').innerHTML = data.types
      .map(function (t) { return '<span class="type-badge">' + t.type.name + '</span>'; })
      .join('');

    var sprites       = data.sprites;
    var normalSprite  =
      (sprites.other && sprites.other['official-artwork'] && sprites.other['official-artwork'].front_default) ||
      (sprites.other && sprites.other.home && sprites.other.home.front_default) ||
      sprites.front_default || '';
    var shinySprite   =
      (sprites.other && sprites.other['official-artwork'] && sprites.other['official-artwork'].front_shiny) ||
      (sprites.other && sprites.other.home && sprites.other.home.front_shiny) ||
      sprites.front_shiny || normalSprite;

    var img = document.getElementById('cardImage');
    img.src = normalSprite;
    img.alt = data.name;
    document.getElementById('shinyBtn').classList.remove('active');

    document.getElementById('cardHeight').textContent = (data.height / 10).toFixed(1) + 'm';
    document.getElementById('cardWeight').textContent = (data.weight / 10).toFixed(1) + 'kg';
    document.getElementById('cardExp').textContent    = data.base_experience != null ? data.base_experience : '—';

    renderStats(data.stats, primaryType);
    renderAbilities(data.abilities);

    return { normalSprite: normalSprite, shinySprite: shinySprite };
  }

  function renderStats(stats, type) {
    document.getElementById('statsContainer').innerHTML = stats.map(function (s) {
      var label = STAT_LABELS[s.stat.name] || s.stat.name.slice(0, 3).toUpperCase();
      var pct   = Math.min(100, (s.base_stat / MAX_STAT) * 100);
      return '<div class="stat-row">' +
        '<span class="stat-name">' + label + '</span>' +
        '<span class="stat-num">' + s.base_stat + '</span>' +
        '<div class="stat-bar-bg">' +
          '<div class="stat-bar-fill stat-bar-' + type + '" style="width:' + pct + '%"></div>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderAbilities(abilities) {
    document.getElementById('abilityTags').innerHTML = abilities.map(function (a) {
      var name   = capitalize(a.ability.name.replace(/-/g, ' '));
      var hidden = a.is_hidden ? ' hidden-ability' : '';
      var label  = a.is_hidden ? ' <em style="opacity:.6;font-size:.7em">(oculta)</em>' : '';
      return '<span class="ability-tag' + hidden + '">' + name + label + '</span>';
    }).join('');
  }

  /* ── Espécie ── */
  function renderSpecies(species) {
    var gen = species.generation
      ? species.generation.name.replace('generation-', 'Gen ').toUpperCase()
      : '—';
    document.getElementById('cardGeneration').textContent = gen;

    var category = '—';
    if (species.genera) {
      for (var i = 0; i < species.genera.length; i++) {
        if (species.genera[i].language.name === 'en') {
          category = species.genera[i].genus;
          break;
        }
      }
    }
    document.getElementById('cardCategory').textContent = category;
  }

  /* ── Evoluções ── */
  async function renderEvolutions(chain, currentName, onEvoClick) {
    var evoEl = document.getElementById('evoChain');
    evoEl.innerHTML = '';

    var displayChain = buildDisplayChain(chain, currentName);

    if (displayChain.length <= 1) {
      evoEl.innerHTML = '<p class="evo-empty">Este Pokemon não possui evolução.</p>';
      return;
    }

    var pokemonDataList = await Promise.all(
      displayChain.map(function (e) {
        return api.fetchPokemon(e.name).catch(function () { return null; });
      })
    );

    for (var i = 0; i < displayChain.length; i++) {
      var pData = pokemonDataList[i];
      if (!pData) continue;
      if (i > 0) evoEl.appendChild(buildArrow(displayChain[i].details && displayChain[i].details[0]));
      evoEl.appendChild(buildEvoCard(pData, currentName, onEvoClick));
    }
  }

  function buildDisplayChain(chain, currentName) {
    var chains = [];
    function collect(node, current) {
      current.push({ name: node.species.name, details: node.evolution_details });
      if (node.evolves_to.length === 0) {
        chains.push(current.slice());
      } else {
        for (var i = 0; i < node.evolves_to.length; i++) {
          collect(node.evolves_to[i], current.slice());
        }
      }
    }
    collect(chain, []);
    for (var i = 0; i < chains.length; i++) {
      for (var j = 0; j < chains[i].length; j++) {
        if (chains[i][j].name === currentName) return chains[i];
      }
    }
    return chains[0] || [];
  }

  function buildArrow(details) {
    var trigger = '→';
    if (details) {
      if (details.min_level)                          trigger = 'Lv.' + details.min_level;
      else if (details.item)                          trigger = capitalize(details.item.name.replace(/-/g, ' '));
      else if (details.trigger && details.trigger.name === 'trade') trigger = 'Trade';
      else if (details.min_happiness)                 trigger = '♥ ' + details.min_happiness;
      else if (details.time_of_day === 'day')         trigger = '☀️';
      else if (details.time_of_day === 'night')       trigger = '🌙';
    }
    var div = document.createElement('div');
    div.className = 'evo-level';
    div.innerHTML = '<span style="font-size:1.4rem;opacity:.5">→</span><span>' + trigger + '</span>';
    return div;
  }

  function buildEvoCard(pData, currentName, onEvoClick) {
    var sprite =
      (pData.sprites.other && pData.sprites.other['official-artwork'] && pData.sprites.other['official-artwork'].front_default) ||
      pData.sprites.front_default || '';
    var isCurrent = pData.name === currentName;

    var card = document.createElement('div');
    card.className = 'evo-card' + (isCurrent ? ' current' : '');
    card.onclick   = function () { onEvoClick(pData.name); };
    card.innerHTML =
      '<img src="' + sprite + '" alt="' + pData.name + '" loading="lazy" />' +
      '<div class="evo-name">' + capitalize(pData.name) + '</div>' +
      '<div class="evo-id">#' + String(pData.id).padStart(3, '0') + '</div>' +
      '<div class="evo-types">' +
        pData.types.map(function (t) {
          return '<span class="evo-type type-' + t.type.name + '">' + t.type.name + '</span>';
        }).join('') +
      '</div>';
    return card;
  }

  return { renderCard, renderSpecies, renderEvolutions, capitalize };
})();
