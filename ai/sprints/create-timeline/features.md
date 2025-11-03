The goal of this sprint is to create the timeline on the canvas. I will attampt to add rules to the user experience. There are two main outcomes of this sprint:
- The canvas will have more constraints around how it works.
- The timeline layer will be added to the canvas.

The canvas constraints:
- The canvas can only be panned left and right.
- The pixel width of the canvas (not the viewport) is 5000px.
- The pixel height of the canvas is the same as the viewport height (since panning can't occur up and down).

The timeline layer:
- The timeline will represent 5000 years.
- The timeline will always be 6px tall, and won't scale with zoom.
- The timeline will always be centered vertically on the canvas.
- The timeline will span from edge to edge on the canvas.
- The timeline will be a solid black line.
- The timeline will have hashes every year.
- The hashes will be 4px wide.
- The hashes will not scale with zoom.
- The hashes will appear conditionally based on the zoom level.
  - The goal is that hashes will never be less than 20px (viewport width) apart, so when they reach that threshold, the scale will change. The scales are something like:
    - Every 1000 years
    - Every 100 years
    - Every 10 years
    - Every 1 year
