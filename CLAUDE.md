# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Gamepad Hub** is a static HTML gamepad review website written in Russian. The site provides honest, hands-on reviews of game controllers with real-world testing data, setup guides for specific games, and a driver/utility catalog. The site is built without a framework — vanilla HTML, CSS, and JavaScript only.

## Architecture

### Data-Driven Design

The site uses **data.js** as the single source of truth for all gamepad reviews and drivers.js for the driver catalog. These JavaScript files export structured data that renders dynamically on pages:

- `GAMEPADS` array: gamepad reviews with metadata (price, purchase date, usage months, genres, specs)
- `CATEGORIES` object: filtering logic for genres and certification status
- `DRIVERS` array: driver/firmware/utility catalog entries with compatibility info

**Do not hardcode gamepad data into HTML**. All new reviews must be added to `data.js` first, then rendered via the existing JavaScript rendering functions.

### File Structure

- **index.html**: Homepage with hero, search, stats chips, category grid, latest reviews, popular games, changelog
- **reviews.html**: Full gamepad listing with filtering by search query and category
- **guides.html**: List of game setup guides
- **drivers.html**: Driver/firmware/utility catalog with type filters
- **about.html**: About page
- **style.css**: Global styles with CSS custom properties for theming
- **data.js**: Gamepad review data and rendering logic
- **drivers.js**: Driver catalog data and filtering
- **gamepad-template.html**: Template for full review pages (sidebar layout)
- **data-form.md**: Structured template for collecting review data

### Rendering Pattern

Pages use vanilla ES5 JavaScript with IIFEs (Immediately Invoked Function Expressions):

```javascript
(function() {
  // rendering logic here
})();