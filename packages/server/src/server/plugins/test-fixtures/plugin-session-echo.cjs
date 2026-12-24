process.on("message", (message) => {
  if (message?.type !== "corso_frame") return;
  process.send?.(message);
});
