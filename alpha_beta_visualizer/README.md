# Alpha-Beta Pruning Visualizer

## 📌 Description
This project demonstrates Alpha-Beta Pruning using a fixed tree structure.

## 🎯 Features
- User inputs leaf node values
- Step-by-step traversal
- Alpha & Beta updates
- Pruning visualization

## ▶️ How to Run
```
python main.py
```

## 🧠 Concept
Alpha-Beta Pruning reduces the number of nodes evaluated in a Minimax algorithm.

## 💡 Key Idea
If β ≤ α → prune the branch

## 🌳 Tree Structure
```
         A (MAX)
       / | \
      B  C  D (MIN)
     /\ /\ /\
    E F G H I J (MAX)
   /\ | /\ | | /\
  K L M N O P Q R S (Leaf nodes)
```

## 📁 File Structure
- `main.py` — Entry point
- `tree.py` — Tree structure definition
- `alpha_beta.py` — Core algorithm logic
- `input_handler.py` — Handles user input for leaf nodes
- `visualizer.py` — Step-by-step console output
- `utils/constants.py` — Leaf node definitions
- `gui/app.py` — (Optional) GUI placeholder
