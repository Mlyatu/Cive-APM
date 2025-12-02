function showWords() {
  const text = document.getElementById("floatWords");
  text.style.opacity = 1;

  setTimeout(() => {
    text.style.opacity = 0;
  }, 4000);
}
