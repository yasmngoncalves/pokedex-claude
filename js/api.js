/**
 * api.js — Camada de acesso à PokeAPI
 * Expõe funções em window.PokeApp.api
 */

window.PokeApp = window.PokeApp || {};

window.PokeApp.api = (function () {
  const BASE_URL = 'https://pokeapi.co/api/v2';

  async function fetchPokemon(nameOrId) {
    const res = await fetch(`${BASE_URL}/pokemon/${nameOrId}`);
    if (!res.ok) throw new Error(`Pokemon "${nameOrId}" não encontrado.`);
    return res.json();
  }

  async function fetchSpecies(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Espécie não encontrada.');
    return res.json();
  }

  async function fetchEvolutionChain(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Cadeia de evolução não encontrada.');
    return res.json();
  }

  function randomPokemonId() {
    return Math.floor(Math.random() * 1025) + 1;
  }

  return { fetchPokemon, fetchSpecies, fetchEvolutionChain, randomPokemonId };
})();
