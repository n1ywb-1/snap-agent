# Accessible Script View and Snap! Example Comparison

These side-by-side captures compare the current Accessible Script View source
with the generated live Snap! project. For examples implemented with custom
blocks, the Snap! column includes both the green-flag caller and the Block
Editor view containing the implementation.

The captures are evidence for a language comparison, not a usability approval.
The small Snap! controls and the need to find the custom block's **Edit**
action are themselves accessibility observations.

The FizzBuzz and Fractal Tree definition captures use taller crops so the
complete block stack and the Block Editor footer are visible.

## Fibonacci

[ASV source](../../examples/fibonacci.asv) ·
[Generated Snap! XML](../../examples/fibonacci.xml) ·
[Open SnapCloud project](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Fibonacci)

<table>
<tr>
<th>Accessible Script View</th>
<th>Live Snap! caller and definition</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
to report fibonacci of n
    if n less than 2
        report n
    end
    set first to n minus 1
    set second to n minus 2
    report fibonacci of first plus fibonacci of second
end

when green flag clicked
    say fibonacci of 10
end
```

</td>
<td width="54%" valign="top">
<img src="fibonacci-main.png" alt="Snap! Fibonacci green-flag script">
<br>
<img src="fibonacci-definition.png" alt="Snap! Fibonacci custom reporter implementation">
</td>
</tr>
</table>

## FizzBuzz

[ASV source](../../examples/fizzbuzz.asv) ·
[Generated Snap! XML](../../examples/fizzbuzz.xml) ·
[Open SnapCloud project](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20FizzBuzz)

<table>
<tr>
<th>Accessible Script View</th>
<th>Live Snap! caller and definition</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
to fizzbuzz up to limit
    for i from 1 to limit
        if i mod 15 equals 0
            say text fizzbuzz end text for 1 seconds
        else if i mod 3 equals 0
            say text fizz end text for 1 seconds
        else if i mod 5 equals 0
            say text buzz end text for 1 seconds
        else
            say i for 1 seconds
        end
    end
end

when green flag clicked
    fizzbuzz up to 15
end
```

</td>
<td width="54%" valign="top">
<img src="fizzbuzz-main.png" alt="Snap! FizzBuzz green-flag script">
<br>
<img src="fizzbuzz-definition.png" alt="Snap! FizzBuzz custom command implementation">
</td>
</tr>
</table>

## Fractal Tree

[ASV source](../../examples/fractal-tree.asv) ·
[Generated Snap! XML](../../examples/fractal-tree.xml) ·
[Open SnapCloud project](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Fractal%20Tree)

<table>
<tr>
<th>Accessible Script View</th>
<th>Live Snap! caller and definition</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
to draw tree of size with depth
    if depth less than 1
        stop this script
    end
    move size steps
    left 25 degrees
    set new size to size times 2 divided by 3
    set new depth to depth minus 1
    draw tree of the new size with the new depth
    right 50 degrees
    draw tree of the new size with the new depth
    left 25 degrees
    move 0 minus size steps
end

when green flag clicked
    pen down
    draw tree of 60 with 4
    pen up
end
```

</td>
<td width="54%" valign="top">
<img src="fractal-tree-main.png" alt="Snap! fractal-tree green-flag script">
<br>
<img src="fractal-tree-definition.png" alt="Snap! fractal-tree custom command implementation">
</td>
</tr>
</table>

## Proper Tail Calls

[ASV source](../../examples/proper-tail-calls.asv) ·
[Generated Snap! XML](../../examples/proper-tail-calls.xml) ·
[Open SnapCloud project](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Proper%20Tail%20Calls)

<table>
<tr>
<th>Accessible Script View</th>
<th>Live Snap! caller and definition</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
to report countdown of n
    if n less than 1
        report n
    end
    set new n to n minus 1
    report countdown of the new n
end

when green flag clicked
    say countdown of 50000
end
```

</td>
<td width="54%" valign="top">
<img src="proper-tail-calls-main.png" alt="Snap! tail-recursion green-flag script">
<br>
<img src="proper-tail-calls-definition.png" alt="Snap! countdown custom reporter implementation">
</td>
</tr>
</table>

## Square

[ASV source](../../examples/square.asv) ·
[Generated Snap! XML](../../examples/square.xml) ·
[Open SnapCloud project](https://snap.berkeley.edu/project?username=n1ywb&projectname=SnapScript%20Square)

<table>
<tr>
<th>Accessible Script View</th>
<th>Live Snap! script</th>
</tr>
<tr>
<td width="46%" valign="top">

```text
when green flag clicked
    pen down
    repeat 4
        move 100 steps
        right one quarter turn
    end
    pen up
end
```

</td>
<td width="54%" valign="top">
<img src="square-main.png" alt="Snap! square script">
</td>
</tr>
</table>

<!-- Co-authored by GitHub Copilot. Scope: ASV/Snap! side-by-side comparison. Model and reasoning-effort setting unavailable. Energy (kWh) and CO2: unavailable. -->
