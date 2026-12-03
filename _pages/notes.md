---
permalink: /notes/
title: "Notes"
excerpt: "Notes"
author_profile: false
published: false
---

# Notes

<p class="note-intro">Here are some notes I put together or collected myself during my studies.</p>

{% if site.data.notes and site.data.notes.size > 0 %}
<ul class="note-list">
  {% for note in site.data.notes %}
  <li>
    <a class="note-item" href="{{ note.file | prepend: '/notes/' | relative_url }}" target="_blank" rel="noopener">
      <span class="note-main">
        <span class="note-title">{{ note.title }}</span>
        {% if note.date %}
        <span class="note-date">{{ note.date }}</span>
        {% endif %}
        {% if note.description %}
        <span class="note-description">{{ note.description }}</span>
        {% endif %}
      </span>
      <span class="note-pdf">PDF</span>
    </a>
  </li>
  {% endfor %}
</ul>
{% else %}
<p class="note-empty">No notes yet.</p>
{% endif %}
