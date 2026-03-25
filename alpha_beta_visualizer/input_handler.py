from utils.constants import LEAF_NODES

def get_leaf_values():
    values = {}
    print("Enter values for leaf nodes:\n")

    for node in LEAF_NODES:
        while True:
            try:
                val = int(input(f"{node}: "))
                values[node] = val
                break
            except ValueError:
                print("❌ Enter a valid number")

    return values
