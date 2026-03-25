def print_visit(node, alpha, beta, depth):
    print("   " * depth + f"Visiting {node} | α={alpha}, β={beta}")

def print_leaf(node, value, depth):
    print("   " * depth + f"Leaf {node} = {value}")

def print_update(node, value, alpha, beta, is_max, depth):
    role = "MAX" if is_max else "MIN"
    print("   " * depth + f"Updated {node} ({role}): value={value}, α={alpha}, β={beta}")

def print_prune(node, depth):
    print("   " * depth + f"✂️ PRUNED remaining children of {node}")
