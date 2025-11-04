# sudoku.py
import os
import time
import platform

# cross-platform clear
CLEAR_CMD = 'cls' if platform.system().lower().startswith('win') else 'clear'

# ---- PUZZLES (from your JS list) ----
puzzles = [
    '800134902041096080005070010008605000406310009023040860500709000010080040000401006',
    '165293004000001632023060090009175000500900018002030049098000006000000950000429381',
    '000003610000015007000008090086000700030800100500120309005060904060900530403701008',
    '001408006093520741000010520602080300007060000005039060064052109020000654500607083',
    '005346170000000050000800009502930741070000003000700020090050632207600400600420007',
    '048301560360008090910670003020000935509010200670020010004002107090100008150834029',
    '008317000004205109000040070327160904901450000045700800030001060872604000416070080',
    '405001068073628500009003070240790030006102005950000021507064213080217050612300007',
    '087002010204017003006800705508001000640008100002050670439180007020900030700023091',
    '620740100070100052508000370067300900090000060800970031002000006000800000450002003'
]

solutions = [
    '867134952241596783395872614978625431456318279123947865534769128619283547782451396',
    '165293874974851632823764195489175263536942718712638549398517426241386957657429381',
    '728493615349615827651278493186539742932847156574126389815362974267984531493751268',
    '251478936893526741476913528642185397937264815185739462364852179728391654519647283',
    '925346178786291354341875269562938741174562983839714526498157632217683495653429817',
    '748391562365248791912675483421786935589413276673529814834962157296157348157834629',
    '298317645764285139153946278327168954981453726645792813539821467872634591416579382',
    '425971368173628594869543172241795836736182945958436721597864213384217659612359487',
    '987532416254617983316849725578261349643798152192354678439185267821976534765423891',
    '623745198974138652518269374267381945391524867845976231782493516136857429459612783'
]

# ---- Helpers ----
def clear_screen():
    os.system(CLEAR_CMD)

def string_to_board(s):
    return [[int(s[i*9 + j]) for j in range(9)] for i in range(9)]

def board_to_string(board):
    return ''.join(str(board[r][c]) for r in range(9) for c in range(9))

def print_board(board):
    print()
    for i in range(9):
        if i % 3 == 0 and i != 0:
            print("------+-------+------")
        row = []
        for j in range(9):
            v = board[i][j]
            cell = str(v) if v != 0 else '.'
            if j % 3 == 0 and j != 0:
                row.append("|")
            row.append(cell)
        print(' '.join(row))
    print()

def find_empty(board):
    for i in range(9):
        for j in range(9):
            if board[i][j] == 0:
                return i, j
    return None

def is_valid(board, num, pos):
    r, c = pos
    # row
    if num in board[r]:
        return False
    # column
    for i in range(9):
        if board[i][c] == num:
            return False
    # 3x3
    br = (r // 3) * 3
    bc = (c // 3) * 3
    for i in range(br, br + 3):
        for j in range(bc, bc + 3):
            if board[i][j] == num:
                return False
    return True

def solve_backtrack(board, animate=False, delay=0.02):
    empty = find_empty(board)
    if not empty:
        return True
    r, c = empty
    for num in range(1, 10):
        if is_valid(board, num, (r, c)):
            board[r][c] = num
            if animate:
                clear_screen()
                print("Solving...\n")
                print_board(board)
                time.sleep(delay)
            if solve_backtrack(board, animate, delay):
                return True
            board[r][c] = 0
            if animate:
                clear_screen()
                print("Backtracking...\n")
                print_board(board)
                time.sleep(delay)
    return False

# ---- Interactive menu ----
def choose_menu():
    clear_screen()
    print("Sudoku Solver")
    print("=============")
    print("1) Choose preset puzzle (0-9)")
    print("2) Enter custom puzzle (9 rows of 9 digits, use 0 for blanks)")
    print("3) Clear board")
    print("4) Fill blanks with zeros")
    print("5) Solve (with animation)")
    print("6) Solve (fast, no animation)")
    print("7) Save current solution to file")
    print("8) Verify against preset solution (if loaded)")
    print("9) Show current board")
    print("0) Exit")
    return input("\nEnter choice: ").strip()

def load_preset():
    idx_input = input("Enter preset index (0-9): ").strip()
    if not idx_input.isdigit() or not (0 <= int(idx_input) < len(puzzles)):
        print("Invalid index.")
        time.sleep(1.2)
        return None, None
    idx = int(idx_input)
    board = string_to_board(puzzles[idx])
    solution = solutions[idx]
    print(f"Loaded puzzle {idx}.")
    time.sleep(0.6)
    return board, solution

def enter_custom():
    print("Enter 9 rows. Use digits 0-9 (0 = blank). No spaces needed, but allowed.")
    s = ''
    for i in range(9):
        row = input(f"Row {i+1}: ").strip().replace(' ', '')
        while len(row) != 9 or not all(ch.isdigit() for ch in row):
            row = input("Invalid. Enter exactly 9 digits for the row: ").strip().replace(' ', '')
        s += row
    return string_to_board(s), None

def save_solution(board):
    s = board_to_string(board)
    fname = input("Filename to save (default sudoku_solution.txt): ").strip() or "sudoku_solution.txt"
    try:
        with open(fname, 'w') as f:
            f.write(s)
        print(f"Saved to {fname}")
    except Exception as e:
        print("Error saving file:", e)
    time.sleep(1)

# ---- Main loop ----
def main():
    current_board = [[0]*9 for _ in range(9)]
    current_solution_str = None
    while True:
        choice = choose_menu()
        if choice == '1':
            b, sol = load_preset()
            if b is not None:
                current_board = b
                current_solution_str = sol
                clear_screen()
                print_board(current_board)
                input("Press Enter to continue...")
        elif choice == '2':
            b, sol = enter_custom()
            current_board = b
            current_solution_str = sol
            clear_screen()
            print_board(current_board)
            input("Press Enter to continue...")
        elif choice == '3':
            current_board = [[0]*9 for _ in range(9)]
            current_solution_str = None
            print("Board cleared.")
            time.sleep(0.6)
        elif choice == '4':
            for r in range(9):
                for c in range(9):
                    if current_board[r][c] == 0:
                        current_board[r][c] = 0
            print("Filled blanks with zeros (no change, placeholder).")
            time.sleep(0.6)
        elif choice == '5':
            clear_screen()
            print_board(current_board)
            print("Solving with animation...")
            solved = solve_backtrack(current_board, animate=True, delay=0.03)
            if solved:
                print("\nSolved!")
            else:
                print("\nNo solution found.")
            input("Press Enter to continue...")
        elif choice == '6':
            print("Solving (fast)...")
            solved = solve_backtrack(current_board, animate=False)
            if solved:
                print("\nSolved!")
                print_board(current_board)
            else:
                print("\nNo solution found.")
            input("Press Enter to continue...")
        elif choice == '7':
            save_solution(current_board)
        elif choice == '8':
            if current_solution_str:
                my_sol = board_to_string(current_board)
                if my_sol == current_solution_str:
                    print("✅ Current solution matches the preset solution.")
                else:
                    print("⚠️ Current solution does NOT match preset.")
            else:
                print("No preset loaded to verify against.")
            time.sleep(1.4)
        elif choice == '9':
            clear_screen()
            print_board(current_board)
            input("Press Enter to continue...")
        elif choice == '0':
            print("Goodbye.")
            break
        else:
            print("Unknown choice.")
            time.sleep(0.6)

if __name__ == "__main__":
    main()
