---
permalink: /travel/
title: "Travel"
excerpt: "Travel"
author_profile: false
---

# Travel

{% if site.data.travel and site.data.travel.size > 0 %}
<ul class="photo-gallery">
  {% assign photos = site.data.travel | sort: "date" | reverse %}
  {% for photo in photos %}
  <li class="photo-card">
    <div class="photo-card-image">
      {% if photo.images %}
        {% assign files = photo.images %}
      {% else %}
        {% assign files = photo.image %}
      {% endif %}
      {% if files.first and files.first.size > 1 %}
        {% for file in files %}
        <img src="{{ file | prepend: '/images/travel/' | relative_url }}" alt="{{ photo.title }}" loading="lazy" decoding="async">
        {% endfor %}
      {% elsif files %}
        <img src="{{ files | prepend: '/images/travel/' | relative_url }}" alt="{{ photo.title }}" loading="lazy" decoding="async">
      {% endif %}
    </div>
    <div class="photo-card-body">
      <h2 class="photo-card-title">{% assign title_parts = photo.title | split: '&' %}{% if title_parts.size > 1 %}{{ title_parts[0] }}<span class="photo-card-amp">&amp;</span>{{ title_parts[1] }}{% else %}{{ photo.title }}{% endif %}</h2>
      {% if photo.date %}
      <p class="photo-card-date">{{ photo.date | date: "%-d %b %Y" }}</p>
      {% endif %}
      <p class="photo-card-text">{{ photo.description }}</p>
    </div>
  </li>
  {% endfor %}
</ul>
{% endif %}
