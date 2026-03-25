from tree import tree
from input_handler import get_leaf_values
from alpha_beta import alpha_beta

import math

def main():
    print("🌳 Alpha-Beta Pruning Visualizer\n")

    values = get_leaf_values()

    print("\n🚀 Starting Algorithm...\n")
    result = alpha_beta('A', tree, values, -math.inf, math.inf, True)

    print("\n✅ Final Result at Root:", result)


if __name__ == "__main__":
    main()
