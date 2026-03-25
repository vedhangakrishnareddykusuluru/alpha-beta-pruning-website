import math
from visualizer import print_visit, print_leaf, print_update, print_prune

def alpha_beta(node, tree, values, alpha, beta, is_max, depth=0):

    if node not in tree:
        print_leaf(node, values[node], depth)
        return values[node]

    print_visit(node, alpha, beta, depth)

    if is_max:
        value = -math.inf

        for child in tree[node]:
            val = alpha_beta(child, tree, values, alpha, beta, False, depth+1)
            value = max(value, val)
            alpha = max(alpha, value)

            print_update(node, value, alpha, beta, True, depth)

            if beta <= alpha:
                print_prune(node, depth)
                break

        return value

    else:
        value = math.inf

        for child in tree[node]:
            val = alpha_beta(child, tree, values, alpha, beta, True, depth+1)
            value = min(value, val)
            beta = min(beta, value)

            print_update(node, value, alpha, beta, False, depth)

            if beta <= alpha:
                print_prune(node, depth)
                break

        return value
