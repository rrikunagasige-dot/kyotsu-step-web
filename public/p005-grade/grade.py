"""Check authoring examples with exact arithmetic without using app grading."""

import ast
import re

from sympy import Rational, simplify, sqrt


INPUT_CHARACTERS = str.maketrans("０１２３４５６７８９＋－／＊（）ｓｑｒｔ　−×÷",
                                 "0123456789+-/*()sqrt -*/")


def exact_expression(node):
    if isinstance(node, ast.Constant) and type(node.value) is int:
        return Rational(node.value)
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
        value = exact_expression(node.operand)
        return -value if isinstance(node.op, ast.USub) else value
    if isinstance(node, ast.BinOp):
        left, right = exact_expression(node.left), exact_expression(node.right)
        if isinstance(node.op, ast.Add):
            return left + right
        if isinstance(node.op, ast.Sub):
            return left - right
        if isinstance(node.op, ast.Mult):
            return left * right
        if isinstance(node.op, ast.Div) and right.is_zero is False:
            return left / right
    if (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
            and node.func.id == "sqrt" and len(node.args) == 1 and not node.keywords):
        radicand = exact_expression(node.args[0])
        if radicand.is_nonnegative:
            return sqrt(radicand)
    raise ValueError("Unsupported or undefined expression")


def has_ambiguous_denominator(expression):
    tokens = re.findall(r"sqrt|[0-9]+|[+*/()-]", expression)
    for position, token in enumerate(tokens):
        if token != "/":
            continue
        end = position + 1
        while end < len(tokens) and tokens[end] in {"+", "-"}:
            end += 1
        if end < len(tokens) and tokens[end] == "sqrt":
            end += 1
        if end < len(tokens) and tokens[end] == "(":
            depth = 1
            end += 1
            while end < len(tokens) and depth:
                depth += (tokens[end] == "(") - (tokens[end] == ")")
                end += 1
        else:
            end += 1
        if end < len(tokens) and tokens[end] == "sqrt":
            return True
    return False


def grade_example(value, mode, expected):
    value = value.translate(INPUT_CHARACTERS).strip()
    if not value:
        return "empty"
    if mode == "fraction":
        match = re.fullmatch(r"([+-]?[0-9]+)\s*/\s*([+-]?[0-9]+)", value)
        if not match:
            return "format"
        try:
            numerator, denominator = map(int, match.groups())
        except ValueError:
            return "format"
        if denominator == 0:
            return "format"
        return "correct" if Rational(numerator, denominator) == expected else "incorrect"
    else:
        if not re.fullmatch(r"(?:[0-9\s+*/()√-]|sqrt)+", value):
            return "format"
        value = re.sub(r"[0-9]+", lambda token: token.group().lstrip("0") or "0", value)
        value = re.sub(r"√\s*([0-9]+)", r"sqrt(\1)", value)
        value = re.sub(r"√\s*(?=\()", "sqrt", value)
        if has_ambiguous_denominator(value):
            return "format"
        value = re.sub(r"(?<=[0-9)])\s*(?=sqrt)", "*", value)
    try:
        result = exact_expression(ast.parse(value, mode="eval").body)
    except (SyntaxError, ValueError):
        return "format"
    return "correct" if simplify(result - expected) == 0 else "incorrect"
