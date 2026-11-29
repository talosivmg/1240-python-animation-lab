/* Each snapshot highlights the Python line responsible for the displayed state.
   In linked-list scenes the row follows next links from the entry node.
   The fields panel also shows changes to links outside that path. */
(() => {
  "use strict";
  function frame(line, caption, values, active, vars, out) {
    return { line, caption, values: [...values], active, vars, ...(out === undefined ? {} : { out }) };
  }

  function bubbleScene(title, initial) {
    const values = [...initial];
    const code = [
      "for end in range(len(items) - 1, 0, -1):",
      "    for j in range(end):",
      "        if items[j] > items[j + 1]:",
      "            items[j], items[j + 1] = items[j + 1], items[j]",
      "print(items)"
    ];
    const steps = [];
    let comparisons = 0;
    let swaps = 0;
    function snapshot(line, caption, active, end, j, out) {
      const vars = { end: String(end), j: String(j), comparisons: String(comparisons), swaps: String(swaps) };
      steps.push(frame(line, caption, values, active, vars, out));
    }
    for (let end = values.length - 1; end > 0; end--) {
      snapshot(1, "This pass checks pairs through index " + end + ". The range for j stops just before end.", [], end, end === values.length - 1 ? "unassigned" : end);
      for (let j = 0; j < end; j++) {
        snapshot(2, "j is " + j + ". Its neighbor is at index " + (j + 1) + ".", [j, j + 1], end, j);
        const left = values[j];
        const right = values[j + 1];
        comparisons++;
        const exchange = left > right;
        snapshot(3, left + " > " + right + " is " + (exchange ? "True. Python enters the swap line." : "False. The pair stays in this order."), [j, j + 1], end, j);
        if (exchange) {
          [values[j], values[j + 1]] = [right, left];
          swaps++;
          snapshot(4, "The right side is evaluated first. The two assignments exchange the neighbors.", [j, j + 1], end, j);
        }
      }
    }
    const out = "[" + values.join(", ") + "]";
    const answer = swaps % 3;
    const options = [String(swaps + 1), String(swaps + 2)];
    options.splice(answer, 0, String(swaps));
    snapshot(5, "All passes are complete. Read the list in ascending order.", [], 1, 0, out);
    return { title, code, steps, question: "How many swaps did this input require?",
      options, answer,
      why: "The condition was true " + swaps + " time" + (swaps === 1 ? "" : "s") + " across " + comparisons + " comparisons. Equal neighbors stay in order." };
  }
  const lessons = {};
  lessons.bubble = {
    title: "Bubble sort", category: "Sorting", intro: "Follow a pair of neighbors through each comparison. A swap moves the larger value one position to the right.", goal: "Explain how a pass places the largest remaining value at its right boundary.",
    scenes: [bubbleScene("Sort four values", [7, 3, 5, 2]), bubbleScene("Trace equal neighbors", [2, 2, 1])]
  };
  lessons.links = {
    title: "Build a linked list", category: "Linked lists", intro: "An Item holds a value and references to its previous and next neighbors. The examples use _object, _prev and _next for those three fields.", goal: "Connect nodes in both directions and distinguish an empty Item from the Python value None.",
    scenes: [
      {title: "Fill an empty Item", code: ["head = Item()", "if head._object is None:", "    head._object = 'A'", "alias = head", "print(alias is head)"],
        steps: [
          frame(1,"Item() allocates one node. In this lesson its three fields begin as None.",["empty"],[0],{head:"node 1","head._object":"None","head._next":"None","head._prev":"None"}),
          frame(2,"head refers to an existing node. Its payload is None, so the condition is true.",["empty"],[0],{"head is None":"False","head._object is None":"True"}),
          frame(3,"Store A in the same node. Its links remain empty.",["A"],[0],{head:"node 1","head._object":"'A'"}),
          frame(4,"Both names refer to node 1. This assignment allocates zero additional nodes.",["A"],[0],{head:"node 1",alias:"node 1"}),
          frame(5,"is compares identity. Both names designate the same object.",["A"],[0],{head:"node 1",alias:"node 1"},"True")],
        question:"After alias = head, how many Item nodes exist?",options:["Two","One","Zero"],answer:1,why:"Assigning a second name copies the reference to the original Item."},
      {title:"Append a second node",code:["# Start with head holding 'A', both links None","tail = Item('B')","head._next = tail","tail._prev = head","print(tail._prev._object)"],
        steps:[
          frame(1,"Start at A. Follow the row from head using _next.",["A"],[0],{"head._next":"None","head._prev":"None"}),
          frame(2,"Allocate B separately. It is reachable from tail, so it does not yet appear on the path from head.",["A"],[0],{tail:"B","tail._prev":"None","head._next":"None"}),
          frame(3,"A now reaches B going forward. B's backward link still needs an assignment.",["A","B"],[0,1],{"head._next":"B","tail._prev":"None"}),
          frame(4,"Point B back to A. Each node can now reach its neighbor.",["A","B"],[0,1],{"head._next":"B","tail._prev":"A"}),
          frame(5,"Start at B, follow _prev to A, then read A's stored payload.",["A","B"],[0],{tail:"B","tail._prev":"A"},"A")],
        question:"Which assignment lets B reach A?",options:["head._next = tail","tail = head","tail._prev = head"],answer:2,why:"_prev belongs to the node on the right. B's _prev must refer to A."}]
  };
  lessons.breadcrumbs = {
    title:"Trace a reference",category:"Linked lists",intro:"Read each dot from left to right. A reference names a node, and reading a link gives you another reference.",goal:"Predict which object a chained expression reaches and which name stays put.",
    scenes:[
      {title:"Walk forward and back",code:["# head refers to A in A ⇄ B ⇄ C","cursor = head","cursor = cursor._next","neighbor = cursor._next","cursor = neighbor._prev","print(cursor._object)"],
       steps:[
         frame(2,"The assignment makes cursor another name for A.",["A","B","C"],[0],{head:"A",cursor:"A"}),
         frame(3,"Read A._next, then rebind cursor to B. head still names A.",["A","B","C"],[1],{head:"A",cursor:"B"}),
         frame(4,"B._next gives C. Store C in neighbor while cursor stays at B.",["A","B","C"],[2],{cursor:"B",neighbor:"C"}),
         frame(5,"Follow C._prev back to B.",["A","B","C"],[1],{head:"A",neighbor:"C",cursor:"B"}),
         frame(6,"Reading B._object gives the payload B.",["A","B","C"],[1],{cursor:"B"},"B")],
       question:"Which name still refers to the first node?",options:["neighbor","head","cursor"],answer:1,why:"Only cursor and neighbor received new assignments. head still points to A."},
      {title:"Insert between neighbors",code:["# Start with A ⇄ C; left refers to A","right = left._next","middle = Item('B')","middle._prev = left","middle._next = right","right._prev = middle","left._next = middle","print(left._next._next._object)"],
       steps:[
         frame(2,"Save C in right before changing the original link.",["A","C"],[1],{left:"A",right:"C"}),
         frame(3,"Allocate B separately from the forward chain.",["A","C"],[],{middle:"B","left._next":"C"}),
         frame(4,"B now points backward to A.",["A","C"],[0],{"middle._prev":"A","middle._next":"None"}),
         frame(5,"B now points forward to C, but A still links directly to C.",["A","C"],[1],{"middle._next":"C","left._next":"C"}),
         frame(6,"Update C's backward link. The forward row still skips B.",["A","C"],[1],{"right._prev":"B","left._next":"C"}),
         frame(7,"Rewire A's forward link last. Both directions now pass through B.",["A","B","C"],[0,1],{"left._next":"B","right._prev":"B"}),
         frame(8,"Read A._next to reach B, then B._next to reach C.",["A","B","C"],[2],{"left._next._next":"C"},"C")],
       question:"Why save right before rewiring A?",options:["To preserve a reference to C","To copy C's entire node","To clear A's payload"],answer:0,why:"The saved reference lets the insertion reconnect B to the original right neighbor."}]
  };  function extraction(title, initial, index) {
    const code = [
      "left, right = node._prev, node._next",
      "if left is not None:",
      "    left._next = right",
      "if right is not None:",
      "    right._prev = left",
      "node._prev = node._next = None",
      "rest = right if right is not None else left",
      "if rest is None:",
      "    rest = Item()",
      "return rest"
    ];
    const before = [...initial];
    const after = initial.filter((_, i) => i !== index);
    const left = initial[index - 1] ?? "None";
    const right = initial[index + 1] ?? "None";
    const cut = initial[index];
    const last = right !== "None" ? right : left;
    const remain = after.length ? after : ["empty"];
    const steps = [];
    const snapshot = (line, caption, values, labels, vars) =>
      steps.push(frame(line, caption, values, labels.map(n => values.indexOf(n)).filter(i => i >= 0), vars));
    snapshot(1,"Read the neighbors of " + cut + " before changing its links.", before, [cut], {node:cut,left,right});
    snapshot(2,"Check whether there is a left neighbor.", before, [cut], {left,"left is not None":left === "None" ? "False" : "True"});
    if (left !== "None") {
      snapshot(3,"Change the left neighbor's forward link to " + right + ". The forward path now skips " + cut + ".",after,[left],{"left._next":right,"node._prev":left});
    }
    const row = left !== "None" ? after : before;
    snapshot(4,"Check whether there is a right neighbor.",row,[right],{right,"right is not None":right === "None" ? "False" : "True"});
    if (right !== "None") {
      snapshot(5,"Change the right neighbor's backward link to " + left + ".",row,[right],{"right._prev":left,"node._next":right});
    }
    snapshot(6,"Clear both links on the extracted node. The row now shows the surviving nodes.",after,[],{node:cut,"node._prev":"None","node._next":"None"});
    snapshot(7,"Prefer the right neighbor as the entry to the remaining list. Fall back to the left neighbor.",after,[last],{rest:last});
    snapshot(8,"Check whether the removed node had any surviving neighbor.",after,[last],{"rest is None":last === "None" ? "True" : "False"});
    if (last === "None") {
      snapshot(9,"This Item class represents an empty list with a fresh placeholder node.",remain,["empty"],{"rest._object":"None","rest._prev":"None","rest._next":"None"});
    }
    snapshot(10,"Return " + (last === "None" ? "the empty Item" : "the surviving node " + last) + ". The detached node still holds its own payload.",remain,[last === "None" ? "empty" : last],{rest:last === "None" ? "empty Item" : last,"node._object":cut});
    const answer = last === "None" ? "A fresh empty Item" : "The node holding " + last;
    code.unshift("def extract(node):");
    for (let i = 1; i < code.length; i++) code[i] = "    " + code[i];
    for (const step of steps) step.line++;
    return {title,code,steps,question:"What does this extraction return?",options:["The detached node",answer,"The payload string"],answer:1,why:last === "None" ? "With both neighbors absent, this class creates an empty Item to represent the remaining list." : "The return value is a node reference. Use it to enter the surviving list."};
  }
  lessons.extract = {
    title:"Extract a node",category:"Linked lists",intro:"Remove an Item without losing access to its neighbors. Watch the surviving list and the detached node's two fields separately.",goal:"Trace the different return references when a middle, head, tail or only node leaves a list.",
    scenes:[extraction("Remove the middle",["A","B","C"],1),extraction("Remove the head",["A","B","C"],0),extraction("Remove the tail",["A","B","C"],2),extraction("Remove the only node",["A"],0)]
  };
  function visitor(title, labels) {
    const code = [
      "def visit(head, caller):",
      "    current = head",
      "    while current is not None:",
      "        if current._object is not None:",
      "            caller.withItem(current._object)",
      "        current = current._next",
      "# caller.withItem(value) appends value to caller.seen"
    ];
    const values = labels.length ? labels : ["empty"];
    const seen = [];
    const progress = () => "[" + seen.map(value => "'" + value + "'").join(", ") + "]";
    const steps = [frame(2,"Begin the walk at head. The visitor's seen list starts empty.",values,[0],{current:values[0],"caller.seen":progress()})];
    values.forEach((node, i) => {
      const value = labels.length ? node : "None";
      steps.push(frame(3,"current refers to an Item, so enter the loop.",values,[i],{current:node,"current is not None":"True"}));
      steps.push(frame(4,"Read the payload. " + (labels.length ? "A stored value qualifies for a callback." : "An empty placeholder has no value to deliver."),values,[i],{"current._object":value,"caller.seen":progress()}));
      if (labels.length) {
        seen.push(node);
        steps.push(frame(5,"The caller receives " + node + " and appends it once.",values,[i],{"current._object":node,"caller.seen":progress()}));
      }
      const next = i + 1 < values.length ? i + 1 : null;
      steps.push(frame(6,next === null ? "The tail's _next is None. current now holds None." : "Follow _next one node forward.",values,next === null ? [] : [next],{current:next === null ? "None" : values[next],"caller.seen":progress()}));
    });
    steps.push(frame(3,"The loop condition is false. Return from visit with the collected values stored on caller.",values,[],{current:"None","caller.seen":progress()}));
    return {title,code,steps,question:"How many times is withItem called?",options:["0","1","3"],answer:labels.length ? 2 : 0,why:labels.length ? "Each of the three nonempty nodes delivers one payload before the pointer advances." : "The guard skips the empty payload. Moving to _next then ends the loop."};
  }
  lessons.visitor = {
    title:"Visit every node",category:"Traversal",intro:"A traversal chooses the order of visits. The caller chooses what to do when its withItem method receives a payload.",goal:"Separate the traversal's current reference from the visitor's growing collection.",
    scenes:[visitor("Collect three payloads",["A","B","C"]),visitor("Skip an empty Item",[])]
  };
  function callback(title, value, action) {
    const prints = action === "print";
    const code = [
      "# item.py",
      "class Item:",
      "    def deliver(self, caller):",
      "        caller.withItem(self._object)",
      "# fruit.py",
      "from item import Item",
      "class Stand:",
      "    def withItem(self, value):",
      prints ? "        print(value.upper())" : "        self.seen.append(value)",
      "# fruit holds an Item; stand holds a Stand with seen = []",
      "fruit.deliver(stand)"
    ];
    const values = [value];
    const result = prints ? value.toUpperCase() : "['" + value + "']";
    const steps = [
      frame(11,"Begin at the fruit.py call site. Python looks up deliver on the Item.",values,[0],{module:"fruit.py",fruit:"Item",stand:"Stand"}),
      frame(3,"Inside Item.deliver, self refers to fruit and caller refers to stand.",values,[0],{module:"item.py",self:"fruit",caller:"stand"}),
      frame(4,"Read the payload and look up withItem on the Stand passed as caller.",values,[0],{module:"item.py","self._object":value,"caller.withItem":"Stand.withItem"}),
      frame(8,"Enter the Stand method in fruit.py. Its self is now the Stand. The payload becomes value.",values,[0],{module:"fruit.py",self:"stand",value}),
      frame(9,prints ? "Call upper on the string, then print the returned text." : "Append the received payload to the Stand's existing collection.",values,[0],prints ? {module:"fruit.py",value,"value.upper()":result} : {module:"fruit.py",value,"stand.seen":result},prints ? result : undefined),
      frame(4,"withItem has returned None. Execution resumes in Item.deliver, which has no more statements.",values,[0],{module:"item.py",self:"fruit","callback result":"None"},prints ? result : undefined),
      frame(11,"deliver returns to the original call site. The Item still stores the original payload.",values,[0],{module:"fruit.py","fruit._object":value,"stand.seen":prints ? "[]" : result},prints ? result : undefined)
    ];
    return {title,code,steps,question:prints ? "Where does the uppercase output come from?" : "Which object keeps the collected value?",options:prints ? ["The import line","Stand.withItem in fruit.py","Item's constructor"] : ["stand","fruit._object","The module name"],answer:prints ? 1 : 0,why:prints ? "Item delivers the original string. The callback converts it to uppercase and prints it." : "Inside withItem, self refers to stand. Appending to self.seen updates that Stand."};
  }
  lessons["cross-file"] = {
    title:"Follow a cross-file callback",category:"Callbacks",intro:"Trace an Item method in item.py and a Stand method in fruit.py. Watch self change as execution crosses the file boundary.",goal:"Identify the active method, its receiver and the payload delivered to the callback.",
    scenes:[callback("Collect a fruit", "pear", "collect"),callback("Print a fruit", "plum", "print")]
  };
  // Edges refer only to nodes visible in the current forward path.
  // A link to a detached, off-row node is described in the fields panel.
  function connectedEdges(size) {
    const edges = [];
    for (let i = 0; i + 1 < size; i++) edges.push([i, i + 1, "next"], [i + 1, i, "prev"]);
    return edges;
  }
  for (const scene of lessons.links.scenes) {
    for (const step of scene.steps) {
      step.edges = connectedEdges(step.values.length);
      if (scene === lessons.links.scenes[1] && step.line === 3) step.edges = [[0, 1, "next"]];
    }
  }
  for (const scene of lessons.breadcrumbs.scenes) {
    for (const step of scene.steps) {
      step.edges = connectedEdges(step.values.length);
      if (scene === lessons.breadcrumbs.scenes[1] && step.line === 6) step.edges = [[0, 1, "next"]];
    }
  }
  for (const scene of lessons.extract.scenes) {
    const initial = scene.steps[0];
    const cut = initial.vars.node;
    const left = initial.vars.left;
    const right = initial.vars.right;
    for (const step of scene.steps) {
      step.edges = connectedEdges(step.values.length);
      // After left._next changes, right._prev still reaches the detached node.
      if ((step.line === 4 || step.line === 5) && left !== "None" && right !== "None") {
        step.edges = step.edges.filter(edge => !(edge[2] === "prev" && step.values[edge[0]] === right));
      }
      // Head removal can still display the old head while the right node points back to None.
      if (step.line === 6 && left === "None" && right !== "None") {
        step.edges = step.edges.filter(edge => !(edge[2] === "prev" && step.values[edge[1]] === cut));
      }
    }
  }
  for (const scene of lessons.visitor.scenes) {
    for (const step of scene.steps) step.edges = connectedEdges(step.values.length);
  }
  globalThis.LAB_LESSONS = lessons;
  globalThis.makeBubbleScene = bubbleScene;
})();
